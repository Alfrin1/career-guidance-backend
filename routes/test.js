const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const PersonalityQuestion = require('../models/PersonalityQuestion');
const TestAttempt = require('../models/TestAttempt');
const College = require('../models/College');
const Stream = require('../models/Stream'); 

router.use(auth);

// start test: sample 10 aptitude + 10 personality based on user's standard
router.post('/start', async (req,res) => {
  const user = req.user;
  const standard = String(user.standard || '10');

  // sample (use smaller sample if DB has fewer)
  const aptitude = await AptitudeQuestion.aggregate([
    { $match: { isActive: true, $or: [{standard}, {standard: 'all'}] } }, { $sample: { size: 10 } }
  ]);
  const personality = await PersonalityQuestion.aggregate([
    { $match: { isActive: true, $or: [{standard}, {standard: 'all'}] } }, { $sample: { size: 10 } }
  ]);

  // prepare client-safe questions (don't send correct answers or internal streamPoints details if you want)
  const safeApt = aptitude.map(q => ({
    _id: q._id,
    type: 'aptitude',
    questionText: q.questionText,
    options: q.options
  }));
  const safePers = personality.map(q => ({
    _id: q._id,
    type: 'personality',
    questionText: q.questionText,
    options: q.options.map((o, i) => ({ id: i, text: o.text }))
  }));

  const attempt = await TestAttempt.create({
    userId: user._id,
    standard,
    questions: [...safeApt.map(q=>({ questionId: q._id, questionType: 'aptitude' })), ...safePers.map(q=>({ questionId: q._id, questionType: 'personality' }))]
  });

  res.json({ attemptId: attempt._id, questions: [...safeApt, ...safePers] });
});

// submit answers

router.post('/submit', async (req,res) => {
  const { attemptId, answers } = req.body;
  if (!attemptId || !Array.isArray(answers)) return res.status(400).json({ message: 'Invalid payload' });

  const attempt = await TestAttempt.findById(attemptId);
  if (!attempt) return res.status(404).json({ message: 'Attempt not found' });

  // load all questions used
  const aptIds = attempt.questions.filter(q=>q.questionType==='aptitude').map(q=>q.questionId);
  const persIds = attempt.questions.filter(q=>q.questionType==='personality').map(q=>q.questionId);

  const aptitudeQuestions = await AptitudeQuestion.find({ _id: { $in: aptIds } }).lean();
  const personalityQuestions = await PersonalityQuestion.find({ _id: { $in: persIds } }).lean();

  const aptMap = new Map(aptitudeQuestions.map(q=>[String(q._id), q]));
  const persMap = new Map(personalityQuestions.map(q=>[String(q._id), q]));

  const scores = { Science:0, Commerce:0, Arts:0 };
  const answerRecords = [];

  for (const a of answers) {
    const qid = String(a.questionId);
    const chosenIndex = a.chosenOptionIndex;

    if (aptMap.has(qid)) {
      const q = aptMap.get(qid);
      const chosen = q.options[chosenIndex];
      const isCorrect = chosen === q.correctAnswer;
      const pointsAdded = {};
      if (isCorrect) {
        const stream = q.relatedStream || 'Science';
        pointsAdded[stream] = (q.weight || 1);
        scores[stream] = (scores[stream] || 0) + (q.weight || 1);
      }
      answerRecords.push({ questionId: q._id, questionType: 'aptitude', chosenOptionIndex: chosenIndex, isCorrect, pointsAdded });
    } else if (persMap.has(qid)) {
      const q = persMap.get(qid);
      const opt = q.options[chosenIndex];
      const pointsAdded = {};
      if (opt && opt.streamPoints && opt.streamPoints.length) {
        for (const sp of opt.streamPoints) {
          const sn = sp.streamName;
          const p = Number(sp.points) || 0;
          pointsAdded[sn] = (pointsAdded[sn] || 0) + p;
          scores[sn] = (scores[sn] || 0) + p;
        }
      }
      answerRecords.push({ questionId: q._id, questionType: 'personality', chosenOptionIndex: chosenIndex, isCorrect: null, pointsAdded });
    }
  }

  const total = (scores.Science||0) + (scores.Commerce||0) + (scores.Arts||0) || 1;
  const normalized = {
    Science: Math.round((scores.Science||0)/total*100),
    Commerce: Math.round((scores.Commerce||0)/total*100),
    Arts: Math.round((scores.Arts||0)/total*100)
  };

  const sorted = Object.entries(normalized).sort((a,b)=>b[1]-a[1]);
  const top = sorted[0][1], second = sorted[1][1];
  let recommendedStreams = [];
  if (top >= 45 && (top - second) >= 12) recommendedStreams = [sorted[0][0]];
  else recommendedStreams = sorted.slice(0,2).map(s=>s[0]);

  // ✅ Fetch recommended courses from Stream DB
  const streams = await Stream.find({ streamName: { $in: recommendedStreams } }).lean();
  const recommendedCourses = streams.flatMap(s => s.courses.map(c => ({
    courseName: c.courseName,
    prerequisites: c.prerequisites,
    relatedCareers: c.relatedCareers
  })));

  // ✅ Fetch recommended colleges
  const colleges = await College.aggregate([
    { $match: { isGovt: true, "coursesOffered.relatedStream": { $in: recommendedStreams } } },
    { $project: { name:1, location:1, websiteLink:1, coursesOffered: {
        $filter: { input: "$coursesOffered", as: "c", cond: { $in: ["$$c.relatedStream", recommendedStreams] } }
      } } },
    { $limit: 10 }
  ]);

  attempt.questions = answerRecords;
  attempt.scores = scores;
  attempt.normalizedScores = normalized;
  attempt.recommendedStreams = recommendedStreams;
  attempt.recommendedCourses = recommendedCourses;   // ✅ stored properly now
  attempt.recommendedColleges = colleges.map(c => ({ collegeId: c._id, courseName: c.coursesOffered[0]?.courseName || '' }));
  await attempt.save();

  res.json({ scores, normalized, recommendedStreams, recommendedCourses, colleges });
});

module.exports = router;