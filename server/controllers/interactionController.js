const Interaction = require('../models/Interaction');
const Course = require('../models/Course');

// POST /api/interactions/view/:courseId — log a view interaction
exports.logView = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    // Log the view interaction
    await Interaction.create({
      userId: req.user._id,
      courseId,
      action: 'view'
    });

    // Also update watch history on user
    const User = require('../models/User');
    const user = await User.findById(req.user._id);
    
    // Update or add to watchHistory
    const existingWatch = user.watchHistory.find(
      w => w.courseId.toString() === courseId
    );
    if (existingWatch) {
      existingWatch.lastWatched = new Date();
    } else {
      user.watchHistory.push({ courseId, lastWatched: new Date() });
    }
    await user.save();

    res.json({ message: 'View logged.' });
  } catch (error) {
    next(error);
  }
};
