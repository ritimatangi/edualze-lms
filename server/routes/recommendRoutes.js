const express = require('express');
const router = express.Router();
const recommendController = require('../controllers/recommendController');
const authMiddleware = require('../middleware/authMiddleware');

// Public — no auth needed
router.get('/trending', recommendController.getTrending);

// Authenticated — personalized recommendations
router.get('/', authMiddleware, recommendController.getRecommendations);

module.exports = router;
