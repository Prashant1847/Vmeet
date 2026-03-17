import jwt from 'jsonwebtoken';
import Student from '../models/Student.js';
import Faculty from '../models/Faculty.js';

export const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if it's a student or faculty
    let user = await Student.findById(decoded.userId);
    if (user) {
      req.user = user;
      req.userType = 'student';
    } else {
      user = await Faculty.findById(decoded.userId);
      if (user) {
        req.user = user;
        req.userType = 'faculty';
      }
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid token' });
    }

    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid token' });
  }
};
