const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Quiz = sequelize.define('Quiz', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  difficulty: {
    type: DataTypes.ENUM('Beginner', 'Intermediate', 'Advanced'),
    allowNull: false,
    defaultValue: 'Beginner',
  },
  duration: {
    type: DataTypes.INTEGER, // minutes
    allowNull: false,
    defaultValue: 10,
  },
  passingScore: {
    type: DataTypes.INTEGER, // percentage
    allowNull: false,
    defaultValue: 60,
  },
  maxAttempts: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 1,
  },
  status: {
    type: DataTypes.ENUM('DRAFT', 'PUBLISHED', 'UNPUBLISHED'),
    allowNull: false,
    defaultValue: 'DRAFT',
  },
  thumbnail: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: 'quizzes',
  timestamps: true,
});

module.exports = Quiz;
