const mongoose = require('mongoose');
const { MONGO_URI } = require('../config');
const College = require('../models/College');
const colleges = require('./colleges.json'); 
async function run() {
  try {
    await mongoose.connect(MONGO_URI);

    await College.deleteMany({});
    await College.insertMany(colleges);

    console.log('✅ Seeded colleges from colleges.json');
    process.exit(0);
  } catch (e) {
    console.error('❌ Error seeding colleges:', e.message);
    process.exit(1);
  }
}

run();
