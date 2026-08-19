const { Op } = require('sequelize');
const { Quiz, Category, Question } = require('../models');

// POST /api/admin/quizzes
const createQuiz = async (req, res, next) => {
  try {
    const {
      title,
      description,
      categoryId,
      difficulty,
      duration,
      passingScore,
      maxAttempts,
      status,
      thumbnail,
    } = req.body;

    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({ success: false, message: 'That category does not exist' });
      }
    }

    const quiz = await Quiz.create({
      title,
      description,
      categoryId: categoryId || null,
      difficulty,
      duration,
      passingScore,
      maxAttempts,
      status: status || 'DRAFT',
      thumbnail,
    });

    res.status(201).json({ success: true, quiz });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/quizzes?search=&status=&category=&page=&limit=
// Admin sees every quiz regardless of status (draft/published/unpublished).
const getQuizzes = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const { search, status, category } = req.query;

    const where = {
      ...(search && { title: { [Op.like]: `%${search}%` } }),
      ...(status && { status }),
      ...(category && { categoryId: category }),
    };

    const { rows, count } = await Quiz.findAndCountAll({
      where,
      include: [
        { model: Category, attributes: ['id', 'name'] },
        { model: Question, attributes: ['id'] },
      ],
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit,
      distinct: true, // keeps `count` accurate with the Question join
    });

    const quizzes = rows.map((q) => ({
      ...q.toJSON(),
      questionCount: q.Questions?.length || 0,
      Questions: undefined,
    }));

    res.status(200).json({
      success: true,
      quizzes,
      pagination: { page, limit, total: count, totalPages: Math.ceil(count / limit) },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/quizzes/:id
const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByPk(req.params.id, {
      include: [
        { model: Category, attributes: ['id', 'name'] },
        { model: Question, attributes: ['id'] },
      ],
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    res.status(200).json({
      success: true,
      quiz: { ...quiz.toJSON(), questionCount: quiz.Questions?.length || 0, Questions: undefined },
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/admin/quizzes/:id
const updateQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByPk(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const {
      title,
      description,
      categoryId,
      difficulty,
      duration,
      passingScore,
      maxAttempts,
      status,
      thumbnail,
    } = req.body;

    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({ success: false, message: 'That category does not exist' });
      }
    }

    // Only touch categoryId if the request actually sent the field —
    // otherwise a partial update (e.g. via API without the frontend
    // form) would silently clear an existing category.
    const categoryUpdate = Object.prototype.hasOwnProperty.call(req.body, 'categoryId')
      ? { categoryId: categoryId || null }
      : {};

    await quiz.update({
      title,
      description,
      difficulty,
      duration,
      passingScore,
      maxAttempts,
      status,
      thumbnail,
      ...categoryUpdate,
    });

    res.status(200).json({ success: true, quiz });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/quizzes/:id/status  { status: "DRAFT" | "PUBLISHED" | "UNPUBLISHED" }
// Split out from updateQuiz because publish/unpublish is a distinct,
// frequent action in the UI (a single toggle) versus a full edit.
const updateQuizStatus = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByPk(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    // A quiz with no questions yet can't meaningfully go live —
    // students would open it to find nothing to answer.
    if (req.body.status === 'PUBLISHED') {
      const questionCount = await Question.count({ where: { quizId: quiz.id } });
      if (questionCount === 0) {
        return res.status(400).json({
          success: false,
          message: 'Add at least one question before publishing this quiz',
        });
      }
    }

    quiz.status = req.body.status;
    await quiz.save();

    res.status(200).json({ success: true, quiz });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/quizzes/:id
// Cascades to that quiz's questions, options, and attempts (see the
// model associations) — the DB enforces that, not this controller.
const deleteQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByPk(req.params.id);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    await quiz.destroy();
    res.status(200).json({ success: true, message: 'Quiz deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createQuiz, getQuizzes, getQuizById, updateQuiz, updateQuizStatus, deleteQuiz };
