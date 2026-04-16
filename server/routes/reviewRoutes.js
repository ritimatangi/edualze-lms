const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const authMiddleware = require('../middleware/authMiddleware');

router.post('/:courseId', authMiddleware, reviewController.addReview);
router.get('/:courseId', reviewController.getCourseReviews);

module.exports = router;
