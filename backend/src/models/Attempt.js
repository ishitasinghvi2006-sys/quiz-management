const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Attempt = sequelize.define('Attempt', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  score: {
    type: DataTypes.INTEGER,
    allowNull: true, // marks obtained
  },
  percentage: {
    type: DataTypes.FLOAT,
    allowNull: true,
  },
  correctAnswers: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  incorrectAnswers: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  unanswered: {
    type: DataTypes.INTEGER,
    allowNull: true,
  },
  timeTaken: {
    type: DataTypes.INTEGER, // seconds
    allowNull: true,
  },
  status: {
    type: DataTypes.ENUM('IN_PROGRESS', 'PASSED', 'FAILED'),
    allowNull: false,
    defaultValue: 'IN_PROGRESS',
  },
  startedAt: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  completedAt: {
    type: DataTypes.DATE,
    allowNull: true,
  },
}, {
  tableName: 'attempts',
  timestamps: true,
});

module.exports = Attempt;
