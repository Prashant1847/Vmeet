import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';

const router = express.Router();

// Student Registration
router.post('/student/register', async (req, res) => {
  try {
    const { email, name, password } = req.body;


    // Check if student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) {
      return res.status(400).json({ message: 'Student already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create student
    const student = new Student({
      email,
      name,
      password: hashedPassword
    });

    await student.save();

    // Create token
    console.log("student path")
    const token = jwt.sign(
      { userId: student._id, userType: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: student._id,
        email: student.email,
        name: student.name,
        isProfileComplete: student.isProfileComplete
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Student Login
router.post('/student/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const student = await Student.findOne({ email });
    if (!student) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: student._id, userType: 'student' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: student._id,
        email: student.email,
        name: student.name,
        isProfileComplete: student.isProfileComplete
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});



// Faculty Registration
router.post('/faculty/register', async (req, res) => {
  try {
    const { email, name, password } = req.body;

    const existingFaculty = await Faculty.findOne({ email });
    if (existingFaculty) {
      return res.status(400).json({ message: 'Faculty already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const faculty = new Faculty({
      email,
      name,
      password: hashedPassword
    });

    await faculty.save();

    const token = jwt.sign(
      { userId: faculty._id, userType: 'faculty' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      token,
      user: {
        id: faculty._id,
        email: faculty.email,
        name: faculty.name,
        isProfileComplete: faculty.isProfileComplete
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Faculty Login
router.post('/faculty/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const faculty = await Faculty.findOne({ email });
    if (!faculty) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, faculty.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { userId: faculty._id, userType: 'faculty' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: faculty._id,
        email: faculty.email,
        name: faculty.name,
        isProfileComplete: faculty.isProfileComplete
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
