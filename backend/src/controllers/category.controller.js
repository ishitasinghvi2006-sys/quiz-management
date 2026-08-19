const { Category, Quiz } = require('../models');

// GET /api/admin/categories
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      order: [['name', 'ASC']],
      include: [{ model: Quiz, attributes: ['id'] }],
    });

    const withCounts = categories.map((c) => ({
      ...c.toJSON(),
      quizCount: c.Quizzes?.length || 0,
      Quizzes: undefined,
    }));

    res.status(200).json({ success: true, categories: withCounts });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/categories  { name, description }
const createCategory = async (req, res, next) => {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const existing = await Category.findOne({ where: { name: name.trim() } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'A category with this name already exists' });
    }

    const category = await Category.create({ name: name.trim(), description });
    res.status(201).json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/categories/:id  { name, description }
const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required' });
    }

    const existing = await Category.findOne({ where: { name: name.trim() } });
    if (existing && existing.id !== category.id) {
      return res.status(409).json({ success: false, message: 'A category with this name already exists' });
    }

    category.name = name.trim();
    category.description = description;
    await category.save();

    res.status(200).json({ success: true, category });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/categories/:id
// Deleting a category doesn't delete its quizzes — the DB relationship
// (Category hasMany Quiz, onDelete SET NULL) just un-categorizes them.
const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    await category.destroy();
    res.status(200).json({ success: true, message: 'Category deleted. Its quizzes are now uncategorized.' });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/categories/:id/quizzes
const getCategoryQuizzes = async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) {
      return res.status(404).json({ success: false, message: 'Category not found' });
    }

    const quizzes = await Quiz.findAll({
      where: { categoryId: category.id },
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({ success: true, category, quizzes });
  } catch (err) {
    next(err);
  }
};

module.exports = { getCategories, createCategory, updateCategory, deleteCategory, getCategoryQuizzes };
