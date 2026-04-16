const express = require('express');
const router = express.Router();
const interactionController = require('../controllers/interactionController');
const authMiddleware = require('../middleware/authMiddleware');

// All interaction routes require auth
router.use(authMiddleware);

router.post('/view/:courseId', interactionController.logView);

module.exports = router;
