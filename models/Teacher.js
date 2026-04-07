const mongoose = require('mongoose');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  subjects: [{ type: String, required: true }], // User jo type karega wo is array mein save hoga
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Teacher', teacherSchema);