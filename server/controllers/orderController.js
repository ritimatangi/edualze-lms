const crypto = require('crypto');
const Order = require('../models/Order');
const User = require('../models/User');
const Interaction = require('../models/Interaction');

// Initialize Razorpay only if real keys are provided
let razorpayInstance = null;
try {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (keyId && keySecret && !keyId.includes('xxxxxxxx')) {
    const Razorpay = require('razorpay');
    razorpayInstance = new Razorpay({
      key_id: keyId,
      key_secret: keySecret
    });
    console.log('✅ Razorpay initialized');
  } else {
    console.log('ℹ️  Razorpay keys not configured — orders will use demo mode');
  }
} catch (err) {
  console.log('ℹ️  Razorpay not available:', err.message);
}

// POST /api/orders/create
exports.createOrder = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('cart');
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Filter out null cart items (stale references)
    const validCart = (user.cart || []).filter(item => item && item._id && item.price !== undefined);
    if (validCart.length === 0) {
      return res.status(400).json({ message: 'Cart is empty.' });
    }

    const totalAmount = validCart.reduce((sum, course) => sum + (course.price || 0), 0);
    const amountInPaise = Math.round(totalAmount * 100);

    if (!razorpayInstance) {
      return res.status(503).json({
        message: 'Payment gateway not configured. Use demo enrollment.',
        demoMode: true
      });
    }

    const razorpayOrder = await razorpayInstance.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt: `order_${Date.now()}`
    });

    // Save pending order
    const order = await Order.create({
      userId: user._id,
      courses: validCart.map(c => c._id),
      totalAmount,
      razorpayOrderId: razorpayOrder.id,
      status: 'pending'
    });

    res.json({
      orderId: razorpayOrder.id,
      amount: amountInPaise,
      currency: 'INR',
      key: process.env.RAZORPAY_KEY_ID,
      orderDbId: order._id
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/orders/verify
exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification data.' });
    }

    // Verify HMAC signature
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      // Mark order as failed
      await Order.findOneAndUpdate(
        { razorpayOrderId: razorpay_order_id },
        { status: 'failed' }
      );
      return res.status(400).json({ message: 'Payment verification failed.' });
    }

    // Update order
    const order = await Order.findOneAndUpdate(
      { razorpayOrderId: razorpay_order_id },
      {
        paymentId: razorpay_payment_id,
        status: 'paid'
      },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    // Update user: add purchased courses, clear cart
    const user = await User.findById(req.user._id);
    if (user) {
      (order.courses || []).forEach(courseId => {
        if (courseId && !user.purchasedCourses.some(id => id && id.toString() === courseId.toString())) {
          user.purchasedCourses.push(courseId);
        }
      });
      user.cart = [];
      await user.save();
    }

    // Log purchase interactions (non-fatal)
    try {
      const interactions = (order.courses || [])
        .filter(courseId => courseId)
        .map(courseId => ({
          userId: req.user._id,
          courseId,
          action: 'purchase'
        }));
      if (interactions.length > 0) {
        await Interaction.insertMany(interactions);
      }
    } catch (interactionErr) {
      console.error('Interaction log error:', interactionErr.message);
    }

    res.json({ message: 'Payment verified successfully.', order });
  } catch (error) {
    next(error);
  }
};

// GET /api/orders/my
exports.getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id })
      .populate('courses')
      .sort({ createdAt: -1 });

    // Filter out null courses in populated results
    const safeOrders = orders.map(order => {
      const obj = order.toObject();
      obj.courses = (obj.courses || []).filter(c => c && c._id);
      return obj;
    });

    res.json({ orders: safeOrders });
  } catch (error) {
    next(error);
  }
};
