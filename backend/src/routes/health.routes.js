const express = require('express');
const router = express.Router();

// GET /api/health — confirms the API and its DB connection are alive.
// Useful for the frontend, uptime checks, and for you to sanity-check
// the setup right now on Day 1.
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Quiz Platform API is up and running 🚀',
    timestamp: new Date().toISOString(),
  });
});

module.exports = router;
