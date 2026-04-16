const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Optional auth middleware — attaches user if token present, but doesn't block
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      const user = await User.findById(decoded.userId)
        .select('name enrolledCourses')
        .populate('enrolledCourses.courseId', 'title category');
      if (user) req.user = user;
    }
  } catch (err) {
    // Ignore — just proceed without user context
  }
  next();
};

// POST /api/chat — public but enhanced with user context when authenticated
router.post('/', optionalAuth, chatController.sendMessage);

module.exports = router;
