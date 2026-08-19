require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const adminRoutes = require('./routes/admin.routes');
const studentRoutes = require('./routes/student.routes');
const quizRoutes = require('./routes/quiz.routes');
const categoryRoutes = require('./routes/category.routes');
const questionRoutes = require('./routes/question.routes');
const { errorHandler, notFound } = require('./middleware/errorHandler');

// --------------------------------------------------------------
// Route files added on later days will be mounted the same way.
// --------------------------------------------------------------

const app = express();

// Required behind a reverse proxy (Render, Railway, Heroku, etc.) so
// rate-limiting and req.secure see the real client IP, not the proxy's.
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Core middleware
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL, credentials: true }));
app.use(express.json({ limit: '100kb' })); // small, deliberate cap — this API never needs large payloads
app.use(express.urlencoded({ extended: true, limit: '100kb' }));
app.use(cookieParser());
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/admin/quizzes', quizRoutes);
app.use('/api/admin/categories', categoryRoutes);
app.use('/api/admin', questionRoutes);

// 404 + error handling (must be last)
app.use(notFound);
app.use(errorHandler);

module.exports = app;