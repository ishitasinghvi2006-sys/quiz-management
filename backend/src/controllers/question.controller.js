const { sequelize, Quiz, Question, Option } = require('../models');

// GET /api/admin/quizzes/:quizId/questions
const getQuestionsByQuiz = async (req, res, next) => {
  try {
    const quiz = await Quiz.findByPk(req.params.quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const questions = await Question.findAll({
      where: { quizId: quiz.id },
      include: [{ model: Option }],
      order: [['createdAt', 'ASC']],
    });

    res.status(200).json({ success: true, quiz: { id: quiz.id, title: quiz.title }, questions });
  } catch (err) {
    next(err);
  }
};

// POST /api/admin/quizzes/:quizId/questions
// { questionText, marks, explanation, difficulty, options: [{optionText, isCorrect}, ...] }
// Question + its options are created together in one transaction so a
// failure partway through never leaves a question with no options.
const createQuestion = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const quiz = await Quiz.findByPk(req.params.quizId);
    if (!quiz) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Quiz not found' });
    }

    const { questionText, marks, explanation, difficulty, options } = req.body;

    const question = await Question.create(
      { quizId: quiz.id, questionText, marks: marks || 1, explanation, difficulty: difficulty || 'Easy' },
      { transaction: t }
    );

    await Option.bulkCreate(
      options.map((o) => ({
        questionId: question.id,
        optionText: o.optionText,
        isCorrect: !!o.isCorrect,
      })),
      { transaction: t }
    );

    await t.commit();

    const full = await Question.findByPk(question.id, { include: [{ model: Option }] });
    res.status(201).json({ success: true, question: full });
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// PUT /api/admin/questions/:id
// Options are fully replaced on edit rather than diffed — simpler and
// safe, since no student attempts can exist yet for an unpublished
// quiz's questions being edited.
const updateQuestion = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const question = await Question.findByPk(req.params.id);
    if (!question) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    const { questionText, marks, explanation, difficulty, options } = req.body;

    await question.update(
      { questionText, marks: marks || 1, explanation, difficulty: difficulty || 'Easy' },
      { transaction: t }
    );

    await Option.destroy({ where: { questionId: question.id }, transaction: t });
    await Option.bulkCreate(
      options.map((o) => ({
        questionId: question.id,
        optionText: o.optionText,
        isCorrect: !!o.isCorrect,
      })),
      { transaction: t }
    );

    await t.commit();

    const full = await Question.findByPk(question.id, { include: [{ model: Option }] });
    res.status(200).json({ success: true, question: full });
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// DELETE /api/admin/questions/:id — cascades to its options.
const deleteQuestion = async (req, res, next) => {
  try {
    const question = await Question.findByPk(req.params.id);
    if (!question) {
      return res.status(404).json({ success: false, message: 'Question not found' });
    }

    await question.destroy();
    res.status(200).json({ success: true, message: 'Question deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getQuestionsByQuiz, createQuestion, updateQuestion, deleteQuestion };
