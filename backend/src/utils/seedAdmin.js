// ============================================================
// One-off script to create the first Admin account.
// ------------------------------------------------------------
// Per the spec: "Admin accounts can either be created manually
// by the system owner or through a secure admin-management
// mechanism." There's no public "sign up as admin" route on
// purpose — anyone could hit it otherwise. Run this once to
// create your first admin, then manage further admins from
// inside the app (built out in Day 6's user management).
//
// Usage:
//   node src/utils/seedAdmin.js "Admin Name" admin@example.com yourPassword123
// ============================================================
require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User } = require('../models');

const run = async () => {
  const [, , name, email, password] = process.argv;

  if (!name || !email || !password) {
    console.log('Usage: node src/utils/seedAdmin.js "Admin Name" admin@example.com yourPassword123');
    process.exit(1);
  }

  await sequelize.authenticate();
  await sequelize.sync();

  const existing = await User.findOne({ where: { email } });
  if (existing) {
    console.log(`❌ A user with email ${email} already exists.`);
    process.exit(1);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const admin = await User.create({ name, email, password: hashedPassword, role: 'ADMIN' });

  console.log(`✅ Admin account created: ${admin.email} (id: ${admin.id})`);
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
