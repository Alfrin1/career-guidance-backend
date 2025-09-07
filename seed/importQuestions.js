// run: node seed/importQuestions.js
const mongoose = require('mongoose');
const { MONGO_URI } = require('../config');
const AptitudeQuestion = require('../models/AptitudeQuestion');
const PersonalityQuestion = require('../models/PersonalityQuestion');

async function run() {
  await mongoose.connect(MONGO_URI);
const aptitude = require('./aptitude.json');
const personality = require('./personality.json');

  // For aptitude.json you may need to transform its structure to match model:
  const aptDocs = aptitude.map(q => ({
    questionText: q.questionText,
    standard: q.standard || '10',
    relatedStream: (q.relatedStreams && q.relatedStreams[0]) || 'Science',
    options: q.options,
    correctAnswer: q.correctAnswer,
    weight: q.weight || 1
  }));

  // personality.json likely already matches; but we map safely:
  const persDocs = personality.map(q => ({
    questionText: q.questionText,
    standard: q.standard || 'all',
    options: q.options.map(o => ({ text: o.text, streamPoints: o.streamPoints })),
    weight: q.weight || 1
  }));

  await AptitudeQuestion.deleteMany({});
  await PersonalityQuestion.deleteMany({});

  await AptitudeQuestion.insertMany(aptDocs);
  await PersonalityQuestion.insertMany(persDocs);

  console.log('Imported aptitude & personality questions');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
