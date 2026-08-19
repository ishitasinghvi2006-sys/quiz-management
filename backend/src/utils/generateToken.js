const jwt = require('jsonwebtoken');

// Signs a JWT carrying just the user's id and role — everything else
// (name, email, etc.) is looked up fresh from the DB when needed,
// so a token never goes stale if a profile is edited later.
const generateToken = (user) => {
  return jwt.sign(
    { id: user.id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

module.exports = generateToken;
