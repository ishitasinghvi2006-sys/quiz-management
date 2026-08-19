const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const { validate, questionRules } = require('../middleware/validators/question.validator');
const {
  getQuestionsByQuiz,
  createQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/question.controller');

router.use(protect, authorize('ADMIN'));

router.get('/quizzes/:quizId/questions', getQuestionsByQuiz);
router.post('/quizzes/:quizId/questions', questionRules, validate, createQuestion);
router.put('/questions/:id', questionRules, validate, updateQuestion);
router.delete('/questions/:id', deleteQuestion);

module.exports = router;
