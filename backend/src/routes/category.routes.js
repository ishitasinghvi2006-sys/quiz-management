const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryQuizzes,
} = require('../controllers/category.controller');

router.use(protect, authorize('ADMIN'));

router.get('/', getCategories);
router.post('/', createCategory);
router.get('/:id/quizzes', getCategoryQuizzes);
router.put('/:id', updateCategory);
router.delete('/:id', deleteCategory);

module.exports = router;
