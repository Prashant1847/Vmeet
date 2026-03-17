import express from 'express';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import Faculty from '../models/Faculty.js';
import { authenticateToken } from '../middleware/auth.js';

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

// Get faculty profile
router.get('/profile', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'faculty') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const faculty = await Faculty.findById(req.user._id).select('-password');
    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Complete faculty profile
router.put('/profile', authenticateToken, upload.single('profilePicture'), async (req, res) => {
  try {
    if (req.userType !== 'faculty') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { department, cabinNumber, academicBlock } = req.body;
    const updateData = {
      department,
      cabinNumber,
      academicBlock,
      isProfileComplete: true
    };

    if (req.file) {
      updateData.profilePicture = `/uploads/profiles/${req.file.filename}`;
    }

    const faculty = await Faculty.findByIdAndUpdate(
      req.user._id,
      updateData,
      { new: true }
    ).select('-password');

    res.json(faculty);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get faculty slots
router.get('/slots', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'faculty') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const faculty = await Faculty.findById(req.user._id)
      .populate('slots.enrolledStudents.studentId', 'name email branch semester profilePicture');

    res.json(faculty.slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
