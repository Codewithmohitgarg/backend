const mongoose = require('mongoose');

const subjectSchema = new mongoose.Schema({
  subject_name: {
    type: String,
    required: true,
    trim: true
  },
  subject_code: {
    type: String,
    required: true,
    unique: true, // Subject code hamesha unique hota hai (e.g., CS101)
    trim: true,
    uppercase: true
  }
});

module.exports = mongoose.model('Subject', subjectSchema);