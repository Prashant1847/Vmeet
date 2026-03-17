import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';
import { authenticateToken } from '../middleware/auth.js';
import Slot from '../models/Slot.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for profile picture uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads/profiles'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage });

// Get student profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const student = await Student.findById(req.user._id).select('-password');
    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete student profile
router.put('/profile', authenticateToken, upload.single('profilePicture'), async (req, res) => {
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { department, branch, semester } = req.body;
    const updateData = {
      department,
      branch,
      semester: parseInt(semester),
      isProfileComplete: true
    };

    if (req.file) {
      updateData.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    const student = await Student.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    ).select('-password');

    res.json(student);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get booked slots
router.get('/booked-slots', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }
      
    const student = await Student.findById(req.user._id)
      .populate({
        path: 'bookedSlots.facultyId',
        select: 'name email department cabinNumber academicBlock profilePicture'
      });

    // Get detailed slot information from faculty documents
    const bookedSlotsWithDetails = await Promise.all(
      student.bookedSlots.map(async (booking) => {
        try {
          const faculty = await Faculty.findById(booking.facultyId);
          const slot = faculty.slots.id(booking.slotId);
          
          return {
            ...booking.toObject(),
            slotId: slot ? {
              _id: slot._id,
              startTime: slot.startTime,
              endTime: slot.endTime,
              purpose: slot.purpose,
              description: slot.description,
              maxStudents: slot.maxStudents,
              enrolledStudents: slot.enrolledStudents,
              isFull: slot.isFull
            } : null,
            facultyId: faculty
          };
        } catch (error) {
          console.error('Error fetching slot details:', error);
          return {
            ...booking.toObject(),
            slotId: null,
            facultyId: booking.facultyId
          };
        }
      })
    );

    res.json(bookedSlotsWithDetails);
    
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Search faculty
router.get('/search-faculty', authenticateToken, async (req, res) => {
  
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { department, name, email, cabinNumber } = req.query;
    const searchQuery = {};

    if (department) searchQuery.department = department;
    if (name) searchQuery.name = { $regex: name, $options: 'i' };
    if (email) searchQuery.email = { $regex: email, $options: 'i' };
    if (cabinNumber) searchQuery.cabinNumber = { $regex: cabinNumber, $options: 'i' };

    const faculty = await Faculty.find(searchQuery)
      .select('name email department cabinNumber academicBlock profilePicture')
      .populate({
        path: 'slots',
        match: { 
          startTime: { $gt: new Date() },
          isFull: false
        },
        select: 'startTime endTime purpose description maxStudents enrolledStudents isFull'
      });
    
    res.json(faculty);
  } catch (error) {

    res.status(500).json({ message: error.message });
  }
});

export default router;
