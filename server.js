const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const { MONGO_URI, PORT } = require('./config');
const authRoutes = require('./routes/auth');
const testRoutes = require('./routes/test');
const adminAuthRoutes = require("./routes/adminAuth");
const adminCollegeRoutes = require("./routes/adminColleges");
const adminAptitudeRoutes = require("./routes/adminAptitude");
const adminPersonalityRoutes = require("./routes/adminPersonality");



const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.use('/api/auth', authRoutes);
app.use('/api/test', testRoutes);
app.use("/api/admin", adminAuthRoutes);
app.use("/api/admin/colleges", adminCollegeRoutes);
app.use("/api/admin/aptitude", adminAptitudeRoutes);
app.use("/api/admin/personality", adminPersonalityRoutes);

mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(()=> {
    console.log('Mongo connected');
    app.listen(PORT, ()=> console.log('Server running on', PORT));
  })
  .catch(err=> console.error(err));
