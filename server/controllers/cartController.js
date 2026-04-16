const User = require('../models/User');
const Course = require('../models/Course');
const Interaction = require('../models/Interaction');

// GET /api/cart
exports.getCart = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('cart');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Filter out null items (deleted courses after reseed)
    const validCart = (user.cart || []).filter(item => item && item._id);

    // If some items were removed, clean up the user document
    if (validCart.length !== (user.cart || []).length) {
      user.cart = validCart.map(item => item._id);
      await user.save();
    }

    res.json({ cart: validCart });
  } catch (error) {
    next(error);
  }
};

// POST /api/cart/:courseId
exports.addToCart = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    // Verify course exists
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ message: 'Course not found.' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Check if already purchased
    if (user.purchasedCourses.some(id => id && id.toString() === courseId)) {
      return res.status(400).json({ message: 'Course already purchased.' });
    }

    // Check if already enrolled (null-safe)
    const alreadyEnrolled = user.enrolledCourses.some(
      ec => ec && ec.courseId && ec.courseId.toString() === courseId
    );
    if (alreadyEnrolled) {
      return res.status(400).json({ message: 'Already enrolled in this course.' });
    }

    // Check if already in cart (null-safe)
    if (user.cart.some(id => id && id.toString() === courseId)) {
      return res.status(400).json({ message: 'Course already in cart.' });
    }

    user.cart.push(courseId);
    await user.save();

    // Log interaction (non-fatal)
    try {
      await Interaction.create({
        userId: req.user._id,
        courseId,
        action: 'cart'
      });
    } catch (interactionErr) {
      console.error('Interaction log error:', interactionErr.message);
    }

    const populated = await User.findById(req.user._id).populate('cart');
    const validCart = (populated.cart || []).filter(item => item && item._id);
    res.json({ cart: validCart });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart/:courseId
exports.removeFromCart = async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    
    user.cart = user.cart.filter(id => id && id.toString() !== courseId);
    await user.save();

    const populated = await User.findById(req.user._id).populate('cart');
    const validCart = (populated.cart || []).filter(item => item && item._id);
    res.json({ cart: validCart });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/cart
exports.clearCart = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { cart: [] });
    res.json({ cart: [] });
  } catch (error) {
    next(error);
  }
};
