const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs'); 
const jwt = require('jsonwebtoken'); 

const Student = require('./models/Student');
const Attendance = require('./models/Attendance');
const Teacher = require('./models/Teacher'); 

const app = express();

app.use(cors());
app.use(bodyParser.json({ limit: '10mb' })); 
app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

// Serve static files (uploaded images)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// 🔴 CHANGE 1: Database Connection Update Kiya Hai 🔴
// Ab ye pehle check karega ki internet par link (MONGO_URI) hai ya nahi. 
// Agar hai toh wahan connect karega, warna tere local computer wale DB se.
const dbURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/attendanceDB';

mongoose.connect(dbURI)
  .then(() => console.log("MongoDB Connected Successfully!"))
  .catch(err => console.log("DB Connection Error:", err));


// --- ALL API ENDPOINTS ---

// 1. TEACHER REGISTRATION
app.post('/api/register-teacher', async (req, res) => {
    try {
      const { name, email, password, subjects } = req.body; 
      if (!name || !email || !password || !subjects || subjects.length === 0) {
        return res.status(400).json({ message: "Bhai, saari details bharo!" });
      }
      let existingTeacher = await Teacher.findOne({ email });
      if (existingTeacher) return res.status(400).json({ message: "Email pehle se registered hai!" });
  
      const salt = await bcrypt.genSalt(10); 
      const hashedPassword = await bcrypt.hash(password, salt); 
  
      const newTeacher = new Teacher({ name, email, password: hashedPassword, subjects });
      await newTeacher.save(); 
      res.status(201).json({ message: "Teacher Registered Successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
});

// 2. TEACHER LOGIN
app.post('/api/login', async (req, res) => {
    try {
      const { email, password } = req.body; 
      if (!email || !password) return res.status(400).json({ message: "Email/password zaroori hai!" });
  
      const teacher = await Teacher.findOne({ email });
      if (!teacher) return res.status(400).json({ message: "Invalid credentials!" });
  
      const isMatch = await bcrypt.compare(password, teacher.password);
      if (!isMatch) return res.status(400).json({ message: "Invalid credentials!" });
  
      const token = jwt.sign({ teacherId: teacher._id }, 'BhaiKaSecretKey123', { expiresIn: '2h' });
      res.status(200).json({
        message: "Login successful!", token: token,
        teacher: { id: teacher._id, name: teacher.name, subjects: teacher.subjects }
      });
    } catch (error) {
        res.status(500).json({ message: "Server error.", error: error.message });
    }
});

// 3. STUDENT REGISTRATION
app.post('/api/register-student', async (req, res) => {
    try {
        const { name, rollNo, image } = req.body;
        const base64Data = image.split(';base64,').pop();
        const imagePath = path.join(uploadDir, `${rollNo}.jpg`);
        fs.writeFileSync(imagePath, base64Data, 'base64');

        const newStudent = new Student({ name, rollNo, imagePath: `/uploads/${rollNo}.jpg` });
        await newStudent.save();
        res.status(200).json({ message: "Student registered successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Server error", error: error.message });
    }
});

// 4. GET STUDENTS
app.get('/api/students', async (req, res) => {
    try {
        const students = await Student.find();
        res.status(200).json(students);
    } catch (error) {
        res.status(500).json({ message: "Error fetching students" });
    }
});

// 5. MARK ATTENDANCE
app.post('/api/attendance', async (req, res) => {
    try {
        const { presentRollNos, subjectName, teacherId, startTime, endTime } = req.body;
        
        if (!subjectName || !teacherId || !startTime || !endTime) {
            return res.status(400).json({ message: "Subject, time aur teacher zaroori hain!" });
        }

        const today = new Date().toISOString().split('T')[0];

        let attendanceRecord = await Attendance.findOne({ 
            date: today, subjectName: subjectName, teacher: teacherId, startTime: startTime 
        });

        if (attendanceRecord) {
            const updatedList = [...new Set([...attendanceRecord.presentStudents, ...presentRollNos])];
            attendanceRecord.presentStudents = updatedList;
            await attendanceRecord.save();
        } else {
            attendanceRecord = new Attendance({
                date: today, subjectName, teacher: teacherId, startTime, endTime, presentStudents: presentRollNos
            });
            await attendanceRecord.save();
        }
        res.status(200).json({ message: "Attendance Marked Successfully!" });
    } catch (error) {
        res.status(500).json({ message: "Error saving attendance" });
    }
});

// 6. GET ATTENDANCE HISTORY
app.get('/api/attendance', async (req, res) => {
    try {
        const records = await Attendance.find().sort({ date: -1 }).populate('teacher', 'name email'); 
        res.status(200).json(records);
    } catch (error) {
        res.status(500).json({ message: "Error fetching history" });
    }
});

// 🔴 CHANGE 2: PORT Update Kiya Hai 🔴
// Live server (Render) apna khud ka port deta hai (process.env.PORT).
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));