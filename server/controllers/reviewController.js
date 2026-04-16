const Review = require('../models/Review');
const Course = require('../models/Course');
const User = require('../models/User');

// POST /api/reviews/:courseId
exports.addReview = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;

    // Check if user purchased or enrolled in the course
    const user = await User.findById(req.user._id);
    const hasPurchased = user.purchasedCourses.some(id => id && id.toString() === courseId);
    const isEnrolled = user.enrolledCourses.some(ec => ec && ec.courseId && ec.courseId.toString() === courseId);
    if (!hasPurchased && !isEnrolled) {
      return res.status(403).json({ message: 'You must enroll in this course before reviewing.' });
    }

    // Check if already reviewed
    const existing = await Review.findOne({ courseId, userId: req.user._id });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this course.' });
    }

    const review = await Review.create({
      courseId,
      userId: req.user._id,
      rating,
      comment
    });

    // Update course rating stats
    const reviews = await Review.find({ courseId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    await Course.findByIdAndUpdate(courseId, {
      rating: Math.round(avgRating * 10) / 10,
      numReviews: reviews.length
    });

    const populated = await Review.findById(review._id).populate('userId', 'name');
    res.status(201).json(populated);
  } catch (error) {
    next(error);
  }
};

// GET /api/reviews/:courseId
exports.getCourseReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ courseId: req.params.courseId })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    res.json({ reviews });
  } catch (error) {
    next(error);
  }
};
