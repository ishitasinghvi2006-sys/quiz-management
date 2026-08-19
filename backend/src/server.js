require('dotenv').config();
const app = require('./app');
const { sequelize, connectDB } = require('./config/database');
require('./models'); // loads every model + association

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();

  // Plain sync() creates any missing tables without touching existing
  // ones. If you change a model's fields during development, the
  // simplest fix is to stop the server, delete the .sqlite file in
  // database/, and restart — sync() will recreate it from scratch.
  // (alter:true exists in Sequelize but is slow and occasionally
  // flaky on SQLite, so it's intentionally not used here.)
  await sequelize.sync();
  console.log('✅ All models synced with the database');

  app.listen(PORT, () => {
    console.log(`✅ Server running on http://localhost:${PORT}`);
    console.log(`   Health check: http://localhost:${PORT}/api/health`);
  });
};

startServer();
