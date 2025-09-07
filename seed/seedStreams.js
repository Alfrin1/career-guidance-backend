// backend/seed/seedStreams.js
require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const Stream = require('../models/Stream'); // Stream model

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Mongo connected'))
  .catch(err => {
    console.error('Mongo connection error:', err);
    process.exit(1);
  });

async function seedStreams() {
  try {
    const filePath = path.join(__dirname, 'streams.json');

    if (!fs.existsSync(filePath)) {
      throw new Error(`JSON file not found at path: ${filePath}`);
    }

    const data = fs.readFileSync(filePath, 'utf-8');
    const json = JSON.parse(data);

    if (!Array.isArray(json.streams)) {
      throw new Error('JSON file does not contain a "streams" array');
    }

    // Clear existing streams
    await Stream.deleteMany({});
    console.log('Existing streams cleared');

    // Insert each stream exactly as in JSON
    const streamDocs = json.streams.map(s => ({
      streamId: s.id,
      streamName: s.streamName,
      streamDescription: s.description,
      courses: s.courses || [],
      bestJobOpportunities: s.bestJobOpportunities || []
    }));

    const result = await Stream.insertMany(streamDocs);
    console.log(`✅ Successfully seeded ${result.length} streams`);

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error seeding streams:', err);
    mongoose.disconnect();
  }
}

seedStreams();
