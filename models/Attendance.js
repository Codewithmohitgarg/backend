const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  date: { type: Date, required: true },
  subjectName: { type: String, required: true }, 
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  startTime: { type: String, required: true }, // NAYA: Class kitne baje shuru hui (e.g. "09:00")
  endTime: { type: String, required: true },   // NAYA: Class kitne baje khatam hui (e.g. "10:00")
  presentStudents: [{ type: String, required: true }]
});

module.exports = mongoose.model('Attendance', attendanceSchema);