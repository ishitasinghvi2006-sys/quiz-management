const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, quizRules, statusRules } = require('../middleware/validators/quiz.validator');
const {
  createQuiz,
  getQuizzes,
  getQuizById,
  updateQuiz,
  updateQuizStatus,
  deleteQuiz,
} = require('../controllers/quiz.controller');

router.use(protect, authorize('ADMIN'));

router.post('/', quizRules, validate, createQuiz);
router.get('/', getQuizzes);
router.get('/:id', getQuizById);
router.put('/:id', quizRules, validate, updateQuiz);
router.patch('/:id/status', statusRules, validate, updateQuizStatus);
router.delete('/:id', deleteQuiz);

module.exports = router;
