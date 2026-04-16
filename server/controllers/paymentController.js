const Course = require('../models/Course');

// ─── Razorpay initialization (safe — won't crash if keys missing) ───
let razorpayInstance = null;
let isDemoMode = false;

try {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (keyId && keySecret && !keyId.includes('xxxxxxxx') && keyId.startsWith('rzp_')) {
    const Razorpay = require('razorpay');
    razorpayInstance = new Razorpay({ key_id: keyId, key_secret: keySecret });
    console.log('✅ Razorpay payment gateway initialized');
  } else {
    isDemoMode = true;
    console.log('ℹ️  Razorpay keys not configured — using demo mode');
  }
} catch (err) {
  isDemoMode = true;
  console.log('ℹ️  Razorpay not available:', err.message, '— using demo mode');
}

// POST /api/payment/create-order
exports.createOrder = async (req, res, next) => {
  try {
    const { amount, courseId } = req.body;

    // Validate amount
    if (!amount || typeof amount !== 'number' || amount <= 0) {
      return res.status(400).json({ message: 'Valid amount is required.' });
    }

    // Optional: validate course exists if courseId provided
    if (courseId) {
      const course = await Course.findById(courseId);
      if (!course) {
        return res.status(404).json({ message: 'Course not found.' });
      }
    }

    const amountInPaise = Math.round(amount * 100);

    // ─── Demo mode: return mock order ───
    if (isDemoMode || !razorpayInstance) {
      const mockOrder = {
        id: `demo_order_${Date.now()}`,
        amount: amountInPaise,
        currency: 'INR',
        status: 'created',
        receipt: `receipt_${Date.now()}`,
        demoMode: true
      };

      return res.json({
        success: true,
        order: mockOrder,
        key: 'demo_key',
        demoMode: true,
        message: 'Demo mode — Razorpay keys not configured. Use demo enrollment.'
      });
    }

    // ─── Live mode: create real Razorpay order ───
    const options = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_${Date.now()}`,
      payment_capture: 1
    };

    const order = await razorpayInstance.orders.create(options);

    res.json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,
      demoMode: false
    });
  } catch (error) {
    console.error('Payment order creation error:', error.message);
    res.status(500).json({
      message: error.message || 'Failed to create payment order.',
      success: false
    });
  }
};

// POST /api/payment/verify
exports.verifyPayment = async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ message: 'Missing payment verification data.', verified: false });
    }

    // Demo mode — skip verification
    if (isDemoMode || !razorpayInstance) {
      return res.json({
        verified: true,
        demoMode: true,
        message: 'Demo mode — payment auto-verified.'
      });
    }

    // Live verification
    const crypto = require('crypto');
    const generatedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ message: 'Payment verification failed.', verified: false });
    }

    res.json({
      verified: true,
      demoMode: false,
      message: 'Payment verified successfully.'
    });
  } catch (error) {
    console.error('Payment verification error:', error.message);
    res.status(500).json({
      message: error.message || 'Payment verification failed.',
      verified: false
    });
  }
};

// GET /api/payment/key — return public Razorpay key (safe to expose)
exports.getKey = (req, res) => {
  res.json({
    key: isDemoMode ? null : process.env.RAZORPAY_KEY_ID,
    demoMode: isDemoMode
  });
};
