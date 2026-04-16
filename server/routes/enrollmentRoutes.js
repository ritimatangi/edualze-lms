const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const authMiddleware = require('../middleware/authMiddleware');

// All enrollment routes require auth
router.use(authMiddleware);

router.post('/:courseId', enrollmentController.enrollInCourse);
router.get('/my', enrollmentController.getMyEnrollments);
router.put('/:courseId/progress', enrollmentController.updateProgress);

module.exports = router;
