const Course = require('../models/Course');
const Review = require('../models/Review');

// GET /api/courses — list with filtering, search, pagination
exports.getCourses = async (req, res, next) => {
  try {
    const {
      category,
      level,
      search,
      minPrice,
      maxPrice,
      sort = 'enrollments',
      order = 'desc',
      page = 1,
      limit = 12
    } = req.query;

    const filter = {};

    if (category) {
      filter.category = { $in: category.split(',') };
    }
    if (level) {
      filter.level = level;
    }
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseFloat(minPrice);
      if (maxPrice) filter.price.$lte = parseFloat(maxPrice);
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { instructor: { $regex: search, $options: 'i' } }
      ];
    }

    const sortObj = {};
    sortObj[sort] = order === 'asc' ? 1 : -1;

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Course.countDocuments(filter);
    const courses = await Course.find(filter)
      .sort(sortObj)
      .skip(skip)
      .limit(parseInt(limit));

    res.json({
      courses,
      page: parseInt(page),
      totalPages: Math.ceil(total / parseInt(limit)),
      total
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/courses/:id — single course with reviews
exports.getCourseById = async (req, res, next) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const reviews = await Review.find({ courseId: course._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 })
      .limit(20);

    res.json({ course, reviews });
  } catch (error) {
    next(error);
  }
};

// POST /api/courses — [admin] create course
exports.createCourse = async (req, res, next) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json(course);
  } catch (error) {
    next(error);
  }
};

// PUT /api/courses/:id — [admin] update course
exports.updateCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json(course);
  } catch (error) {
    next(error);
  }
};

// DELETE /api/courses/:id — [admin] delete course
exports.deleteCourse = async (req, res, next) => {
  try {
    const course = await Course.findByIdAndDelete(req.params.id);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }
    res.json({ message: 'Course deleted.' });
  } catch (error) {
    next(error);
  }
};
