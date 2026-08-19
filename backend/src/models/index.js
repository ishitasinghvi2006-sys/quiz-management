// ============================================================
// Model associations
// ------------------------------------------------------------
// This file wires up every relationship in the schema from
// section 20 of the spec: Users, Categories, Quizzes,
// Questions, Options, Attempts, Answers.
// ============================================================
const { sequelize } = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Quiz = require('./Quiz');
const Question = require('./Question');
const Option = require('./Option');
const Attempt = require('./Attempt');
const Answer = require('./Answer');

// Category (1) --- (many) Quiz
Category.hasMany(Quiz, { foreignKey: 'categoryId', onDelete: 'SET NULL' });
Quiz.belongsTo(Category, { foreignKey: 'categoryId' });

// Quiz (1) --- (many) Question
Quiz.hasMany(Question, { foreignKey: 'quizId', onDelete: 'CASCADE' });
Question.belongsTo(Quiz, { foreignKey: 'quizId' });

// Question (1) --- (many) Option
Question.hasMany(Option, { foreignKey: 'questionId', onDelete: 'CASCADE' });
Option.belongsTo(Question, { foreignKey: 'questionId' });

// User (1) --- (many) Attempt, Quiz (1) --- (many) Attempt
User.hasMany(Attempt, { foreignKey: 'userId', onDelete: 'CASCADE' });
Attempt.belongsTo(User, { foreignKey: 'userId' });

Quiz.hasMany(Attempt, { foreignKey: 'quizId', onDelete: 'CASCADE' });
Attempt.belongsTo(Quiz, { foreignKey: 'quizId' });

// Attempt (1) --- (many) Answer, Question (1) --- (many) Answer
Attempt.hasMany(Answer, { foreignKey: 'attemptId', onDelete: 'CASCADE' });
Answer.belongsTo(Attempt, { foreignKey: 'attemptId' });

Question.hasMany(Answer, { foreignKey: 'questionId' });
Answer.belongsTo(Question, { foreignKey: 'questionId' });

// Option selected for a given Answer
Option.hasMany(Answer, { foreignKey: 'selectedOptionId' });
Answer.belongsTo(Option, { foreignKey: 'selectedOptionId' });

module.exports = {
  sequelize,
  User,
  Category,
  Quiz,
  Question,
  Option,
  Attempt,
  Answer,
};
