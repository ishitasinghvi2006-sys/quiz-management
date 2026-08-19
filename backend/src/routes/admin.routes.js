const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getDashboardStats,
  getStudents,
  getStudentById,
  updateStudentStatus,
  deleteStudent,
} = require('../controllers/admin.controller');
const { getAnalytics } = require('../controllers/analytics.controller');

// Every route below is admin-only.
router.use(protect, authorize('ADMIN'));

router.get('/ping', (req, res) => {
  res.status(200).json({
    success: true,
    message: `Hello, Admin ${req.user.name}. This route is admin-only.`,
  });
});

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);

router.get('/students', getStudents);
router.get('/students/:id', getStudentById);
router.patch('/students/:id/status', updateStudentStatus);
router.delete('/students/:id', deleteStudent);

module.exports = router;
