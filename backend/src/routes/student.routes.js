const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { getPublishedQuizzes, getPublishedQuizById } = require('../controllers/studentQuiz.controller');
const {
  startAttempt,
  getAttempt,
  submitAttempt,
  getAttemptResult,
  getMyAttempts,
  getDashboardStats,
} = require('../controllers/attempt.controller');
const { getLeaderboard, getCategories } = require('../controllers/leaderboard.controller');

router.use(protect, authorize('STUDENT'));

router.get('/ping', (req, res) => {
  res.status(200).json({
    success: true,
    message: `Hello, ${req.user.name}. This route is student-only.`,
  });
});

// Quiz discovery (spec sections 16-17)
router.get('/quizzes', getPublishedQuizzes);
router.get('/quizzes/:id', getPublishedQuizById);

// Quiz attempts (spec sections 11-14)
router.post('/quizzes/:id/start', startAttempt);
router.get('/attempts', getMyAttempts);
router.get('/attempts/:id', getAttempt);
router.post('/attempts/:id/submit', submitAttempt);
router.get('/attempts/:id/result', getAttemptResult);

// Student dashboard (spec section 15)
router.get('/dashboard-stats', getDashboardStats);

// Leaderboard (spec section 19)
router.get('/leaderboard', getLeaderboard);
router.get('/categories', getCategories);

module.exports = router;