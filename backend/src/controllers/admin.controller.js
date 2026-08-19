const { Op, fn, col } = require('sequelize');
const { User, Quiz, Question, Attempt } = require('../models');

// GET /api/admin/stats
// Powers the 8 stat cards on the admin dashboard (spec section 5).
// All numbers are computed live from the database — nothing hardcoded.
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalStudents,
      totalQuizzes,
      publishedQuizzes,
      draftQuizzes,
      totalQuestions,
      totalAttempts,
      passedAttempts,
      failedAttempts,
      avgScoreResult,
    ] = await Promise.all([
      User.count({ where: { role: 'STUDENT' } }),
      Quiz.count(),
      Quiz.count({ where: { status: 'PUBLISHED' } }),
      Quiz.count({ where: { status: 'DRAFT' } }),
      Question.count(),
      Attempt.count(),
      Attempt.count({ where: { status: 'PASSED' } }),
      Attempt.count({ where: { status: 'FAILED' } }),
      Attempt.findOne({ attributes: [[fn('AVG', col('percentage')), 'avg']], raw: true }),
    ]);

    res.status(200).json({
      success: true,
      stats: {
        totalStudents,
        totalQuizzes,
        publishedQuizzes,
        draftQuizzes,
        totalQuestions,
        totalAttempts,
        averageScore: avgScoreResult?.avg ? Math.round(avgScoreResult.avg) : 0,
        passedAttempts,
        failedAttempts,
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/students?search=&page=&limit=
// Section 6: list, search students. Each row also carries the
// spec's "Student Information": quizzes attempted, average score,
// highest score — all computed by aggregating that student's Attempts.
const getStudents = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page) || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 50);
    const search = (req.query.search || '').trim();

    const where = {
      role: 'STUDENT',
      ...(search && {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ],
      }),
    };

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpire'] },
      order: [['createdAt', 'DESC']],
      limit,
      offset: (page - 1) * limit,
    });

    const students = await Promise.all(
      rows.map(async (student) => {
        const attempts = await Attempt.findAll({
          where: { userId: student.id, status: { [Op.in]: ['PASSED', 'FAILED'] } },
          attributes: ['percentage'],
          raw: true,
        });

        const quizzesAttempted = attempts.length;
        const scores = attempts.map((a) => a.percentage).filter((p) => p != null);
        const averageScore = scores.length
          ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
          : 0;
        const highestScore = scores.length ? Math.round(Math.max(...scores)) : 0;

        return { ...student.toJSON(), quizzesAttempted, averageScore, highestScore };
      })
    );

    res.status(200).json({
      success: true,
      students,
      pagination: {
        page,
        limit,
        total: count,
        totalPages: Math.ceil(count / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// GET /api/admin/students/:id — single student's profile + quiz history.
// The "quiz history" list here is intentionally light until Day 5+
// adds real quizzes; the shape is ready for it already.
const getStudentById = async (req, res, next) => {
  try {
    const student = await User.findOne({
      where: { id: req.params.id, role: 'STUDENT' },
      attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpire'] },
    });

    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    const attempts = await Attempt.findAll({
      where: { userId: student.id },
      include: [{ model: Quiz, attributes: ['id', 'title'] }],
      order: [['createdAt', 'DESC']],
    });

    res.status(200).json({ success: true, student, attempts });
  } catch (err) {
    next(err);
  }
};

// PATCH /api/admin/students/:id/status  { status: "ACTIVE" | "INACTIVE" }
const updateStudentStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['ACTIVE', 'INACTIVE'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be ACTIVE or INACTIVE' });
    }

    const student = await User.findOne({ where: { id: req.params.id, role: 'STUDENT' } });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    student.status = status;
    await student.save();

    res.status(200).json({
      success: true,
      message: `${student.name} is now ${status === 'ACTIVE' ? 'active' : 'deactivated'}`,
      student: { id: student.id, status: student.status },
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /api/admin/students/:id
const deleteStudent = async (req, res, next) => {
  try {
    const student = await User.findOne({ where: { id: req.params.id, role: 'STUDENT' } });
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }

    await student.destroy();
    res.status(200).json({ success: true, message: 'Student account deleted' });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getDashboardStats,
  getStudents,
  getStudentById,
  updateStudentStatus,
  deleteStudent,
};
