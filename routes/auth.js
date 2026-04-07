const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // Password verify karne ke liye
const jwt = require('jsonwebtoken'); // Token generate karne ke liye
const Teacher = require('../models/Teacher');
const TeacherSubject = require('../models/TeacherSubject');

// --- TEACHER REGISTRATION API ENDPOINT ---
// (Purana code, change nahi hua hai)
// URL: POST /api/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, subjectIds } = req.body; 

    if (!name || !email || !password || !subjectIds || subjectIds.length === 0) {
      return res.status(400).json({ message: "Bhai, saari details aur kam se kam ek subject zaroori hai!" });
    }

    let existingTeacher = await Teacher.findOne({ email });
    if (existingTeacher) {
      return res.status(400).json({ message: "Ye email pehle se registered hai bhai!" });
    }

    const salt = await bcrypt.genSalt(10); 
    const hashedPassword = await bcrypt.hash(password, salt); 

    const newTeacher = new Teacher({
      name,
      email,
      password: hashedPassword 
    });

    const savedTeacher = await newTeacher.save(); 

    const subjectMappings = subjectIds.map(subjectId => ({
      teacher: savedTeacher._id, 
      subject: subjectId 
    }));

    await TeacherSubject.insertMany(subjectMappings); 

    res.status(201).json({ message: "Teacher Registered Successfully! Ab Subjects map ho gaye hain." });

  } catch (error) {
    console.error("Error in registration:", error);
    res.status(500).json({ message: "Bhai, registration fail ho gaya! Server error.", error: error.message });
  }
});

// --- TEACHER LOGIN API ENDPOINT (Naya Step) ---
// URL: POST /api/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body; // Frontend se email aur password nikalenge

    // 1. Basic Validation
    if (!email || !password) {
      return res.status(400).json({ message: "Bhai, email aur password dono zaroori hain!" });
    }

    // 2. Check karna ki teacher database mein hai ya nahi
    // Hume pure password hash ko fetch karne ke liye explicit `select('+password')` use karna pad sakta hai agar model mein hide hai
    const teacher = await Teacher.findOne({ email });
    if (!teacher) {
      return res.status(400).json({ message: "Invalid email ya password bhai!" });
    }

    // 3. Password Compare karna (Frontend wala vs Database wala hash)
    const isMatch = await bcrypt.compare(password, teacher.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid email ya password bhai!" });
    }

    // 4. Secure JWT Token Generate karna
    // Payload mein teacher ki ID save karenge
    const payload = {
      teacherId: teacher._id
    };

    // Secret Key hamesha enviroment variable mein honi chahiye, par abhi testing ke liye hum plain string use kar rahe hain
    const jwtSecret = 'BhaiKaSecretKey123'; // Is secret key se token verify hoga, ise secure rakho

    // Token sign karenge, payload, secret, aur expiry time ke saath
    const token = jwt.sign(
      payload,
      jwtSecret,
      { expiresIn: '1h' } // Token 1 ghante mein expire ho jayega (security ke liye best hai)
    );

    // 5. Successful Response: Token aur Teacher Name frontend ko bhejo
    res.status(200).json({
      message: "Login successful bhai!",
      token: token,
      teacher: {
        id: teacher._id,
        name: teacher.name
      }
    });

  } catch (error) {
    console.error("Error in login:", error);
    res.status(500).json({ message: "Bhai, login fail ho gaya! Server error.", error: error.message });
  }
});

module.exports = router;