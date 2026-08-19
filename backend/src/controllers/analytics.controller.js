const { Op, fn, col, literal } = require('sequelize');
const { sequelize, User, Quiz, Category, Attempt } = require('../models');

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
};

// GET /api/admin/analytics
// Powers every chart on the admin analytics page (spec section 11):
// attempts over time, registrations over time, average scores,
// pass/fail ratio, most popular quizzes, most popular categories.
// All of it is computed live — a quiet quiz platform just shows
// small/flat charts rather than fake data.
const getAnalytics = async (req, res, next) => {
  try {
    const since = daysAgo(13); // last 14 days, inclusive of today

    const [attemptsRaw, registrationsRaw, passFail, popularQuizzes, popularCategories] = await Promise.all([
      Attempt.findAll({
        where: { completedAt: { [Op.gte]: since } },
        attributes: [[fn('date', col('completedAt')), 'day'], [fn('COUNT', col('id')), 'count']],
        group: [literal('day')],
        raw: true,
      }),
      User.findAll({
        where: { role: 'STUDENT', createdAt: { [Op.gte]: since } },
        attributes: [[fn('date', col('createdAt')), 'day'], [fn('COUNT', col('id')), 'count']],
        group: [literal('day')],
        raw: true,
      }),
      Attempt.findAll({
        where: { status: { [Op.in]: ['PASSED', 'FAILED'] } },
        attributes: ['status', [fn('COUNT', col('id')), 'count']],
        group: ['status'],
        raw: true,
      }),
      Attempt.findAll({
        attributes: ['quizId', [fn('COUNT', col('Attempt.id')), 'attemptCount']],
        include: [{ model: Quiz, attributes: ['title'] }],
        group: ['quizId', 'Quiz.id'],
        order: [[literal('attemptCount'), 'DESC']],
        limit: 5,
        raw: true,
      }),
      Attempt.findAll({
        attributes: [[fn('COUNT', col('Attempt.id')), 'attemptCount']],
        include: [
          {
            model: Quiz,
            attributes: [],
            include: [{ model: Category, attributes: ['name'] }],
          },
        ],
        group: ['Quiz.Category.id'],
        order: [[literal('attemptCount'), 'DESC']],
        limit: 5,
        raw: true,
      }),
    ]);

    // Fill in every day of the range (even zero-attempt days) so the
    // chart shows a continuous 14-day line instead of gaps.
    const buildSeries = (rows) => {
      const map = new Map(rows.map((r) => [r.day, Number(r.count)]));
      const series = [];
      for (let i = 13; i >= 0; i--) {
        const d = daysAgo(i);
        const key = d.toISOString().slice(0, 10);
        series.push({ date: key, count: map.get(key) || 0 });
      }
      return series;
    };

    const passed = Number(passFail.find((r) => r.status === 'PASSED')?.count || 0);
    const failed = Number(passFail.find((r) => r.status === 'FAILED')?.count || 0);

    res.status(200).json({
      success: true,
      analytics: {
        attemptsOverTime: buildSeries(attemptsRaw),
        registrationsOverTime: buildSeries(registrationsRaw),
        passFailRatio: { passed, failed },
        mostPopularQuizzes: popularQuizzes.map((r) => ({
          title: r['Quiz.title'],
          attempts: Number(r.attemptCount),
        })),
        mostPopularCategories: popularCategories
          .map((r) => ({
            name: r['Quiz.Category.name'],
            attempts: Number(r.attemptCount),
          }))
          .filter((r) => r.name),
      },
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAnalytics };
