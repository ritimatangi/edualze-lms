const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const authMiddleware = require('../middleware/authMiddleware');

// POST /api/payment/create-order — create a Razorpay order (auth required)
router.post('/create-order', authMiddleware, paymentController.createOrder);

// POST /api/payment/verify — verify payment signature (auth required)
router.post('/verify', authMiddleware, paymentController.verifyPayment);

// GET /api/payment/key — get Razorpay public key (public)
router.get('/key', paymentController.getKey);

module.exports = router;
