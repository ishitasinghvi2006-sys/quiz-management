// ============================================================
// Database connection (Sequelize)
// ------------------------------------------------------------
// Dev default: SQLite — a single file on disk, zero setup.
// Production:  Postgres or MySQL — just change DB_DIALECT and
//              the connection fields in your .env file.
// ============================================================
require('dotenv').config();
const { Sequelize } = require('sequelize');
const path = require('path');

const dialect = process.env.DB_DIALECT || 'sqlite';

let sequelize;

if (dialect === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, '..', '..', process.env.DB_STORAGE || './database/quiz_platform.sqlite'),
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
  });
} else {
  // postgres / mysql / mariadb
  sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      dialect,
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
    }
  );
}

const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log(`✅ Database connected (${dialect})`);
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
