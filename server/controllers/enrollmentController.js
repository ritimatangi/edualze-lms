const User = require('../models/User');
const Course = require('../models/Course');
const Interaction = require('../models/Interaction');

// Helper: clean stale course references from a user (after DB reseed)
async function cleanStaleReferences(user) {
  const originalLength = user.enrolledCourses.length;

  // Filter out enrolledCourses with null/invalid courseId
  user.enrolledCourses = user.enrolledCourses.filter(ec => ec && ec.courseId);

  // Filter out purchasedCourses that are null
  user.purchasedCourses = user.purchasedCourses.filter(id => id);

  // Filter out cart items that are null
  user.cart = user.cart.filter(id => id);

  // Filter out watchHistory with null courseId
  if (user.watchHistory) {
    user.watchHistory = user.watchHistory.filter(w => w && w.courseId);
  }

  // Only save if something changed
  if (user.enrolledCourses.length !== originalLength) {
    await user.save();
  }
}

// POST /api/enroll/:courseId — enroll in a course (free)
exports.enrollInCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const userId = req.user._id;

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Clean stale references first (handles post-reseed broken data)
    await cleanStaleReferences(user);

    // Check if already enrolled (with null safety)
    const alreadyEnrolled = user.enrolledCourses.some(
      (ec) => ec.courseId && ec.courseId.toString() === courseId
    );
    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this course.' });
    }

    // Enroll
    user.enrolledCourses.push({
      courseId,
      progress: 0,
      enrolledAt: new Date(),
      lastAccessed: new Date()
    });

    // Also add to purchasedCourses for recommendation engine compatibility
    if (!user.purchasedCourses.map(id => id.toString()).includes(courseId)) {
      user.purchasedCourses.push(courseId);
    }

    await user.save();

    // Increment enrollment count on course
    await Course.findByIdAndUpdate(courseId, { $inc: { enrollments: 1 } });

    // Log interaction
    try {
      await Interaction.create({
        userId,
        courseId,
        action: 'purchase'
      });
    } catch (interactionErr) {
      // Don't fail enrollment if interaction logging fails
      console.error('Interaction log error:', interactionErr.message);
    }

    // Return populated enrollment data
    const updatedUser = await User.findById(userId)
      .populate('enrolledCourses.courseId');

    const enrollment = updatedUser.enrolledCourses.find(
      (ec) => ec.courseId && ec.courseId._id && ec.courseId._id.toString() === courseId
    );

    res.status(201).json({
      enrollment: enrollment ? {
        _id: enrollment._id,
        course: enrollment.courseId,
        progress: enrollment.progress,
        enrolledAt: enrollment.enrolledAt,
        lastAccessed: enrollment.lastAccessed
      } : null
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/enroll/my — get all enrolled courses with progress
exports.getMyEnrollments = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id)
      .populate('enrolledCourses.courseId');

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Clean stale references (handles post-reseed broken data)
    await cleanStaleReferences(user);

    // Re-populate after cleaning
    const cleanUser = await User.findById(req.user._id)
      .populate('enrolledCourses.courseId');

    // Filter out any with null courseId (deleted courses) — SAFE
    const enrollments = cleanUser.enrolledCourses
      .filter(ec => ec && ec.courseId && ec.courseId._id)
      .map(ec => ({
        _id: ec._id,
        course: ec.courseId,
        progress: ec.progress,
        enrolledAt: ec.enrolledAt,
        lastAccessed: ec.lastAccessed
      }))
      .sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed));

    res.json({ enrollments });
  } catch (error) {
    next(error);
  }
};

// PUT /api/enroll/:courseId/progress — update progress
exports.updateProgress = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { progress } = req.body;

    if (progress === undefined || progress < 0 || progress > 100) {
      return res.status(400).json({ message: 'Progress must be between 0 and 100.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Clean stale references
    await cleanStaleReferences(user);

    const enrollment = user.enrolledCourses.find(
      (ec) => ec.courseId && ec.courseId.toString() === courseId
    );

    if (!enrollment) {
      return res.status(404).json({ message: 'Not enrolled in this course.' });
    }

    enrollment.progress = progress;
    enrollment.lastAccessed = new Date();
    await user.save();

    // Log completion interaction if 100%
    if (progress === 100) {
      try {
        await Interaction.create({
          userId: req.user._id,
          courseId,
          action: 'complete'
        });
      } catch (interactionErr) {
        console.error('Interaction log error:', interactionErr.message);
      }
    }

    res.json({
      courseId,
      progress: enrollment.progress,
      lastAccessed: enrollment.lastAccessed
    });
  } catch (error) {
    next(error);
  }
};
