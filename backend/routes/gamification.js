const express = require('express');
const router = express.Router();
const gamificationController = require('../controllers/gamificationController');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/leaderboard', authMiddleware, gamificationController.getLeaderboard);

module.exports = router;
