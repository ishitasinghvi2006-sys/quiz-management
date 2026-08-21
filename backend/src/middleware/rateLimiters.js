const rateLimit = require('express-rate-limit');

// Applied only to auth endpoints that are realistic brute-force
// targets. Everything else stays unthrottled — a global limiter
// would just make legitimate use (browsing, taking quizzes) flaky.

// Login/register: generous enough for normal mistakes, tight enough
// to slow down credential-stuffing.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in a few minutes.' },
});

// Forgot-password: stricter, since each hit can trigger an email
// send (or, right now, log a reset link) and is a common abuse target.
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many reset requests. Please try again later.' },
});

module.exports = { authLimiter, forgotPasswordLimiter };