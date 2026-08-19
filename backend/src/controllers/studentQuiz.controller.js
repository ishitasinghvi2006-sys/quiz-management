const { Op } = require('sequelize');
const { Quiz, Category, Question } = require('../models');

// GET /api/student/quizzes?search=&category=&difficulty=&page=
// Students only ever see PUBLISHED quizzes — this is the one place
// in the whole app that enforces that rule (spec section 7:
// "Only published quizzes should be available to students").
const getPublishedQuizzes = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 12, 50);
    const { search, category, difficulty } = req.query;

    const where = {
      status: 'PUBLISHED',
      ...(search && { title: { [Op.like]: `%${search}%` } }),
      ...(category && { categoryId: category }),
      ...(difficulty && { difficulty }),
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
      distinct: true,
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

// GET /api/student/quizzes/:id — quiz details page, before starting.
// Deliberately excludes questions/options/correct-answers.
const getPublishedQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({
      where: { id: req.params.id, status: 'PUBLISHED' },
      include: [
        { model: Category, attributes: ['id', 'name'] },
        { model: Question, attributes: ['id'] },
      ],
    });

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found or not published' });
    }

    res.status(200).json({
      success: true,
      quiz: { ...quiz.toJSON(), questionCount: quiz.Questions?.length || 0, Questions: undefined },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getPublishedQuizzes, getPublishedQuizById };
