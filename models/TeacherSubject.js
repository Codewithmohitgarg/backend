const mongoose = require('mongoose');

const teacherSubjectSchema = new mongoose.Schema({
  teacher: {
    type: mongoose.Schema.Types.ObjectId, // 'Teacher' table ki unique ID
    ref: 'Teacher',
    required: true
  },
  subject: {
    type: mongoose.Schema.Types.ObjectId, // 'Subject' table ki unique ID
    ref: 'Subject',
    required: true
  }
});

// Ek teacher aur ek subject ka combination unique hona chahiye
teacherSubjectSchema.index({ teacher: 1, subject: 1 }, { unique: true });

module.exports = mongoose.model('TeacherSubject', teacherSubjectSchema);