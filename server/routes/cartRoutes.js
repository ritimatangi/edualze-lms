const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const authMiddleware = require('../middleware/authMiddleware');

router.use(authMiddleware);

router.get('/', cartController.getCart);
router.post('/:courseId', cartController.addToCart);
router.delete('/:courseId', cartController.removeFromCart);
router.delete('/', cartController.clearCart);

module.exports = router;
