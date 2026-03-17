import express from 'express';
import Faculty from '../models/Faculty.js';
import Student from '../models/Student.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Create slot (faculty only)
router.post('/create', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'faculty') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { startTime, endTime, purpose, description, maxStudents } = req.body;

    // Validate time
    if (new Date(startTime) <= new Date()) {
      return res.status(400).json({ message: 'Start time must be in the future' });
    }

    if (new Date(endTime) <= new Date(startTime)) {
      return res.status(400).json({ message: 'End time must be after start time' });
    }

    const faculty = await Faculty.findById(req.user._id);
    
    const newSlot = {
      startTime,
      endTime,
      purpose,
      description,
      maxStudents,
      enrolledStudents: []
    };

    faculty.slots.push(newSlot);
    await faculty.save();

    res.status(201).json(faculty.slots[faculty.slots.length - 1]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Book slot (student only)
router.post('/book/:facultyId/:slotIndex', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { facultyId, slotIndex } = req.params;
    const student = await Student.findById(req.user._id);

    // Check if student already has a booking at this time
    const hasConflict = student.bookedSlots.some(booking => {
      const bookingStart = new Date(booking.startTime);
      const bookingEnd = new Date(booking.endTime);
      const slotStart = new Date(req.body.startTime);
      const slotEnd = new Date(req.body.endTime);
      
      return (bookingStart < slotEnd && bookingEnd > slotStart);
    });

    if (hasConflict) {
      return res.status(400).json({ message: 'You already have a booking at this time' });
    }

    const faculty = await Faculty.findById(facultyId);
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    const slot = faculty.slots[slotIndex];
    if (!slot) {
      return res.status(404).json({ message: 'Slot not found' });
    }

    // Check if slot is full
    if (slot.enrolledStudents.length >= slot.maxStudents) {
      return res.status(400).json({ message: 'Slot is full' });
    }

    // Check if student is already enrolled
    const isAlreadyEnrolled = slot.enrolledStudents.some(
      enrollment => enrollment.studentId.toString() === student._id.toString()
    );

    if (isAlreadyEnrolled) {
      return res.status(400).json({ message: 'Already booked this slot' });
    }

    // Add student to slot
    slot.enrolledStudents.push({
      studentId: student._id,
      name: student.name,
      profilePicture: student.profilePicture,
      branch: student.branch,
      semester: student.semester
    });

    // Mark slot as full if reached capacity
    if (slot.enrolledStudents.length >= slot.maxStudents) {
      slot.isFull = true;
    }

    await faculty.save();

    // Add slot to student's booked slots
    student.bookedSlots.push({
      slotId: slot._id,
      facultyId: faculty._id,
      startTime: slot.startTime,
      endTime: slot.endTime
    });

    await student.save();

    res.json({ message: 'Slot booked successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get available slots for a faculty
router.get('/available/:facultyId', authenticateToken, async (req, res) => {
  try {
    const faculty = await Faculty.findById(req.params.facultyId);
    console.log(faculty);
    if (!faculty) {
      return res.status(404).json({ message: 'Faculty not found' });
    }

    const availableSlots = faculty.slots.filter(slot => 
      new Date(slot.startTime) > new Date() && 
      !slot.isFull &&
      slot.enrolledStudents.length < slot.maxStudents
    );

    res.json(availableSlots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Cancel slot booking (student only)
router.delete('/cancel/:bookingId', authenticateToken, async (req, res) => {
  try {
    if (req.userType !== 'student') {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { bookingId } = req.params;
    const student = await Student.findById(req.user._id);

    // Find the booking to cancel
    const bookingIndex = student.bookedSlots.findIndex(
      booking => booking._id.toString() === bookingId
    );

    if (bookingIndex === -1) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const booking = student.bookedSlots[bookingIndex];

    // Remove student from faculty's slot
    const faculty = await Faculty.findById(booking.facultyId);
    if (faculty) {
      const slot = faculty.slots.id(booking.slotId);
      if (slot) {
        // Remove student from enrolled students
        slot.enrolledStudents = slot.enrolledStudents.filter(
          enrollment => enrollment.studentId.toString() !== student._id.toString()
        );
        
        // Update slot full status
        if (slot.isFull && slot.enrolledStudents.length < slot.maxStudents) {
          slot.isFull = false;
        }
        
        await faculty.save();
      }
    }

    // Remove booking from student's booked slots
    student.bookedSlots.splice(bookingIndex, 1);
    await student.save();

    res.json({ message: 'Slot cancelled successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Clean up expired slots (run this periodically)
router.delete('/cleanup', async (req, res) => {
  try {
    const faculties = await Faculty.find();
    
    faculties.forEach(async (faculty) => {
      faculty.slots = faculty.slots.filter(slot => 
        new Date(slot.endTime) > new Date()
      );
      await faculty.save();
    });

    res.json({ message: 'Expired slots cleaned up' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
