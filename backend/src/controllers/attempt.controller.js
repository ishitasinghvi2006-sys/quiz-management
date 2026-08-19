const { Op } = require('sequelize');
const { sequelize, Quiz, Question, Option, Attempt, Answer } = require('../models');

// Finalizes an IN_PROGRESS attempt: scores whatever answers exist,
// marks everything else unanswered, and writes Answer rows. Used by
// both the real submit endpoint and by auto-expiry (when a student
// comes back to an attempt whose timer has already run out).
const finalizeAttempt = async (attempt, quiz, answersMap, t) => {
  const questions = await Question.findAll({
    where: { quizId: quiz.id },
    include: [{ model: Option }],
    transaction: t,
  });

  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  let obtainedMarks = 0;
  let totalMarks = 0;

  const answerRows = [];

  for (const question of questions) {
    totalMarks += question.marks;
    const selectedOptionId = answersMap.get(question.id) ?? null;

    if (selectedOptionId == null) {
      unansweredCount += 1;
      answerRows.push({
        attemptId: attempt.id,
        questionId: question.id,
        selectedOptionId: null,
        isCorrect: false,
      });
      continue;
    }

    const selectedOption = question.Options.find((o) => o.id === Number(selectedOptionId));
    const isCorrect = !!selectedOption?.isCorrect;

    if (isCorrect) {
      correctCount += 1;
      obtainedMarks += question.marks;
    } else {
      incorrectCount += 1;
    }

    answerRows.push({
      attemptId: attempt.id,
      questionId: question.id,
      selectedOptionId: selectedOption ? selectedOption.id : null,
      isCorrect,
    });
  }

  await Answer.bulkCreate(answerRows, { transaction: t });

  const percentage = totalMarks > 0 ? (obtainedMarks / totalMarks) * 100 : 0;
  const status = percentage >= quiz.passingScore ? 'PASSED' : 'FAILED';

  const startedAtMs = new Date(attempt.startedAt).getTime();
  const maxDurationSeconds = quiz.duration * 60;
  const elapsedSeconds = Math.floor((Date.now() - startedAtMs) / 1000);
  const timeTaken = Math.min(elapsedSeconds, maxDurationSeconds);

  await attempt.update(
    {
      score: obtainedMarks,
      percentage,
      correctAnswers: correctCount,
      incorrectAnswers: incorrectCount,
      unanswered: unansweredCount,
      timeTaken,
      status,
      completedAt: new Date(),
    },
    { transaction: t }
  );

  return attempt;
};

// POST /api/student/quizzes/:id/start
// Starts a new attempt, or resumes an existing IN_PROGRESS one if the
// student already has one for this quiz (e.g. they refreshed the page
// instead of submitting). Enforces maxAttempts using only COMPLETED
// attempts, so an abandoned/expired attempt doesn't waste a try
// unfairly — it gets auto-finalized here if its timer has run out.
const startAttempt = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const quiz = await Quiz.findOne({ where: { id: req.params.id, status: 'PUBLISHED' }, transaction: t });
    if (!quiz) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Quiz not found or not published' });
    }

    const questionCount = await Question.count({ where: { quizId: quiz.id }, transaction: t });
    if (questionCount === 0) {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'This quiz has no questions yet' });
    }

    let existing = await Attempt.findOne({
      where: { userId: req.user.id, quizId: quiz.id, status: 'IN_PROGRESS' },
      transaction: t,
    });

    if (existing) {
      const expiresAtMs = new Date(existing.startedAt).getTime() + quiz.duration * 60 * 1000;
      if (Date.now() > expiresAtMs) {
        // Their time already ran out — auto-finalize with no answers
        // recorded (we don't persist partial answers server-side) and
        // fall through to start a fresh attempt if they have one left.
        await finalizeAttempt(existing, quiz, new Map(), t);
        existing = null;
      }
    }

    if (existing) {
      await t.commit();
      const expiresAt = new Date(new Date(existing.startedAt).getTime() + quiz.duration * 60 * 1000);
      const questions = await Question.findAll({
        where: { quizId: quiz.id },
        include: [{ model: Option, attributes: ['id', 'optionText'] }],
        order: [['createdAt', 'ASC']],
      });
      return res.status(200).json({ success: true, resumed: true, attempt: existing, quiz, questions, expiresAt });
    }

    const completedCount = await Attempt.count({
      where: { userId: req.user.id, quizId: quiz.id, status: { [Op.in]: ['PASSED', 'FAILED'] } },
      transaction: t,
    });

    if (completedCount >= quiz.maxAttempts) {
      await t.rollback();
      return res.status(403).json({
        success: false,
        message: `You've used all ${quiz.maxAttempts} allowed attempt(s) for this quiz`,
      });
    }

    const attempt = await Attempt.create(
      { userId: req.user.id, quizId: quiz.id, status: 'IN_PROGRESS', startedAt: new Date() },
      { transaction: t }
    );

    await t.commit();

    const expiresAt = new Date(new Date(attempt.startedAt).getTime() + quiz.duration * 60 * 1000);
    const questions = await Question.findAll({
      where: { quizId: quiz.id },
      include: [{ model: Option, attributes: ['id', 'optionText'] }],
      order: [['createdAt', 'ASC']],
    });

    res.status(201).json({ success: true, resumed: false, attempt, quiz, questions, expiresAt });
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// GET /api/student/attempts/:id
// Used to resume/refresh mid-quiz: recomputes remaining time from the
// backend's own clock rather than trusting anything the browser says.
const getAttempt = async (req, res, next) => {
  try {
    const attempt = await Attempt.findOne({ where: { id: req.params.id, userId: req.user.id } });
    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    const quiz = await Quiz.findByPk(attempt.quizId);

    if (attempt.status === 'IN_PROGRESS') {
      const expiresAtMs = new Date(attempt.startedAt).getTime() + quiz.duration * 60 * 1000;
      if (Date.now() > expiresAtMs) {
        const t = await sequelize.transaction();
        await finalizeAttempt(attempt, quiz, new Map(), t);
        await t.commit();
        return res.status(200).json({ success: true, expired: true, attempt });
      }

      const questions = await Question.findAll({
        where: { quizId: quiz.id },
        include: [{ model: Option, attributes: ['id', 'optionText'] }],
        order: [['createdAt', 'ASC']],
      });

      return res.status(200).json({
        success: true,
        resumed: true,
        attempt,
        quiz,
        questions,
        expiresAt: new Date(expiresAtMs),
      });
    }

    res.status(200).json({ success: true, attempt });
  } catch (err) {
    next(err);
  }
};

// POST /api/student/attempts/:id/submit
// { answers: [{ questionId, selectedOptionId }, ...] }
// This is the ONLY place a score is ever computed — always against
// the DB's Option.isCorrect, never anything the client sends. See
// spec section 13: "scoring calculation should happen on the backend
// so students cannot manipulate their score through frontend code."
const submitAttempt = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const attempt = await Attempt.findOne({
      where: { id: req.params.id, userId: req.user.id },
      transaction: t,
    });

    if (!attempt) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }

    if (attempt.status !== 'IN_PROGRESS') {
      await t.rollback();
      return res.status(400).json({ success: false, message: 'This attempt has already been submitted' });
    }

    const quiz = await Quiz.findByPk(attempt.quizId, { transaction: t });

    const answers = Array.isArray(req.body.answers) ? req.body.answers : [];
    const answersMap = new Map(answers.map((a) => [Number(a.questionId), a.selectedOptionId]));

    await finalizeAttempt(attempt, quiz, answersMap, t);
    await t.commit();

    res.status(200).json({ success: true, attempt });
  } catch (err) {
    await t.rollback();
    next(err);
  }
};

// GET /api/student/attempts/:id/result — full review: every question,
// the student's answer, the correct answer, and the explanation.
const getAttemptResult = async (req, res, next) => {
  try {
    const attempt = await Attempt.findOne({
      where: { id: req.params.id, userId: req.user.id },
      include: [{ model: Quiz, attributes: ['id', 'title', 'passingScore', 'duration'] }],
    });

    if (!attempt) {
      return res.status(404).json({ success: false, message: 'Attempt not found' });
    }
    if (attempt.status === 'IN_PROGRESS') {
      return res.status(400).json({ success: false, message: 'This attempt has not been submitted yet' });
    }

    const answers = await Answer.findAll({
      where: { attemptId: attempt.id },
      include: [
        { model: Question, include: [{ model: Option }] },
      ],
    });

    const review = answers.map((a) => ({
      questionId: a.Question.id,
      questionText: a.Question.questionText,
      explanation: a.Question.explanation,
      options: a.Question.Options.map((o) => ({ id: o.id, optionText: o.optionText, isCorrect: o.isCorrect })),
      selectedOptionId: a.selectedOptionId,
      isCorrect: a.isCorrect,
    }));

    res.status(200).json({ success: true, attempt, review });
  } catch (err) {
    next(err);
  }
};

// GET /api/student/attempts — attempt history list for this student.
const getMyAttempts = async (req, res, next) => {
  try {
    const attempts = await Attempt.findAll({
      where: { userId: req.user.id, status: { [Op.in]: ['PASSED', 'FAILED'] } },
      include: [{ model: Quiz, attributes: ['id', 'title'] }],
      order: [['completedAt', 'DESC']],
    });

    res.status(200).json({ success: true, attempts });
  } catch (err) {
    next(err);
  }
};

// GET /api/student/dashboard-stats
const getDashboardStats = async (req, res, next) => {
  try {
    const attempts = await Attempt.findAll({
      where: { userId: req.user.id, status: { [Op.in]: ['PASSED', 'FAILED'] } },
      attributes: ['percentage', 'status', 'correctAnswers', 'incorrectAnswers', 'unanswered'],
      raw: true,
    });

    const quizzesAttempted = attempts.length;
    const passed = attempts.filter((a) => a.status === 'PASSED').length;
    const failed = attempts.filter((a) => a.status === 'FAILED').length;
    const scores = attempts.map((a) => a.percentage).filter((p) => p != null);
    const averageScore = scores.length ? Math.round(scores.reduce((s, v) => s + v, 0) / scores.length) : 0;
    const highestScore = scores.length ? Math.round(Math.max(...scores)) : 0;
    const totalQuestionsAnswered = attempts.reduce(
      (sum, a) => sum + (a.correctAnswers || 0) + (a.incorrectAnswers || 0),
      0
    );

    res.status(200).json({
      success: true,
      stats: { quizzesAttempted, passed, failed, averageScore, highestScore, totalQuestionsAnswered },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  startAttempt,
  getAttempt,
  submitAttempt,
  getAttemptResult,
  getMyAttempts,
  getDashboardStats,
};
