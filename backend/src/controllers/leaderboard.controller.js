const { Op } = require('sequelize');
const { Attempt, User, Quiz, Category } = require('../models');

const startOfWeek = () => {
  const d = new Date();
  d.setDate(d.getDate() - 6); // rolling 7 days, simpler and timezone-safe than "calendar week"
  d.setHours(0, 0, 0, 0);
  return d;
};

const startOfMonth = () => {
  const d = new Date();
  d.setDate(d.getDate() - 29); // rolling 30 days, same reasoning
  d.setHours(0, 0, 0, 0);
  return d;
};

// GET /api/student/leaderboard?scope=overall|weekly|monthly&category=&sortBy=avgScore|highestScore|completed
// Spec section 19: rank by highest score, average score, or quizzes
// completed; overall, category-wise, weekly, or monthly.
//
// Aggregation is done in JS rather than a SQL GROUP BY — the dataset
// for a course project is small, and this keeps the logic identical
// across SQLite/Postgres/MySQL with no dialect-specific SQL.
const getLeaderboard = async (req, res, next) => {
  try {
    const { scope = 'overall', category, sortBy = 'avgScore' } = req.query;

    const where = { status: { [Op.in]: ['PASSED', 'FAILED'] } };
    if (scope === 'weekly') where.completedAt = { [Op.gte]: startOfWeek() };
    if (scope === 'monthly') where.completedAt = { [Op.gte]: startOfMonth() };

    const attempts = await Attempt.findAll({
      where,
      include: [
        { model: User, attributes: ['id', 'name'] },
        { model: Quiz, attributes: [], where: category ? { categoryId: category } : undefined },
      ],
    });

    const byUser = new Map();
    for (const attempt of attempts) {
      const userId = attempt.userId;
      if (!byUser.has(userId)) {
        byUser.set(userId, { userId, name: attempt.User.name, scores: [], completed: 0 });
      }
      const entry = byUser.get(userId);
      entry.scores.push(attempt.percentage);
      entry.completed += 1;
    }

    let leaderboard = Array.from(byUser.values()).map((entry) => ({
      userId: entry.userId,
      name: entry.name,
      avgScore: Math.round(entry.scores.reduce((s, v) => s + v, 0) / entry.scores.length),
      highestScore: Math.round(Math.max(...entry.scores)),
      completed: entry.completed,
    }));

    const sortKey = ['avgScore', 'highestScore', 'completed'].includes(sortBy) ? sortBy : 'avgScore';
    leaderboard.sort((a, b) => b[sortKey] - a[sortKey]);

    leaderboard = leaderboard.map((row, i) => ({ ...row, rank: i + 1 }));

    const currentUserRow = leaderboard.find((row) => row.userId === req.user.id) || null;

    res.status(200).json({
      success: true,
      leaderboard: leaderboard.slice(0, 20),
      currentUser: currentUserRow,
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/student/categories — a read-only category list so the
// leaderboard's category filter has options. Deliberately separate
// from the admin category endpoints (which require ADMIN).
const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.findAll({ order: [['name', 'ASC']] });
    res.status(200).json({ success: true, categories });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaderboard, getCategories };