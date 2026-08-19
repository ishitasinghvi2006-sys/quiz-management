const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { User } = require('../models');
const generateToken = require('../utils/generateToken');

// Sends the JWT back both as an httpOnly cookie (so the frontend
// never has to touch it directly) and in the JSON body (handy for
// tools like Postman, or a mobile client later).
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user);

  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  res.status(statusCode).cookie('token', token, cookieOptions).json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  });
};

// POST /api/auth/register  — students register here; role is always
// forced to STUDENT so nobody can grant themselves admin via the API.
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ where: { email } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with this email already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: 'STUDENT',
    });

    sendTokenResponse(user, 201, res);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/login — works for both students and admins;
// the role on the returned user is what the frontend uses to route
// people to the right dashboard.
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    if (user.status === 'INACTIVE') {
      return res.status(403).json({ success: false, message: 'This account has been deactivated' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/logout — clears the cookie. Stateless JWTs can't be
// "revoked" server-side without a blocklist, which is overkill here;
// clearing the cookie is enough for this app's needs.
const logout = (req, res) => {
  res.cookie('token', 'none', {
    httpOnly: true,
    expires: new Date(Date.now() + 1000),
  });
  res.status(200).json({ success: true, message: 'Logged out' });
};

// GET /api/auth/me — lets the frontend ask "who am I?" on page load
// to restore a session without re-sending credentials.
const getMe = async (req, res) => {
  res.status(200).json({ success: true, user: req.user });
};

// POST /api/auth/forgot-password
// Generates a reset token, stores only its HASH on the user record
// (so a leaked database doesn't hand out valid reset tokens), and
// emails the plain token to the user via a reset link.
//
// NOTE: no email service is wired up yet — sending real emails needs
// SMTP credentials (e.g. Nodemailer + Gmail/SendGrid), which belongs
// in your .env, not in code. Until then, this returns the reset URL
// directly in the response when NODE_ENV=development, so you can
// test the whole flow locally without an inbox.
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ where: { email } });

    // Always respond the same way whether or not the email exists —
    // this stops attackers from using this endpoint to check which
    // emails are registered.
    const genericResponse = {
      success: true,
      message: 'If an account with that email exists, a reset link has been sent.',
    };

    if (!user) {
      return res.status(200).json(genericResponse);
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    user.resetPasswordToken = crypto.createHash('sha256').update(resetToken).digest('hex');
    user.resetPasswordExpire = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    await user.save();

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;

    // TODO (Day 14 / production): replace this with a real email send, e.g.
    //   await sendEmail({ to: user.email, subject: 'Reset your password', resetUrl });
    console.log(`🔑 Password reset link for ${user.email}: ${resetUrl}`);

    res.status(200).json({
      ...genericResponse,
      ...(process.env.NODE_ENV === 'development' && { devResetUrl: resetUrl }),
    });
  } catch (err) {
    next(err);
  }
};

// PUT /api/auth/reset-password/:token
const resetPassword = async (req, res, next) => {
  try {
    const hashedToken = crypto.createHash('sha256').update(req.params.token).digest('hex');

    const user = await User.findOne({
      where: { resetPasswordToken: hashedToken },
    });

    if (!user || !user.resetPasswordExpire || user.resetPasswordExpire < new Date()) {
      return res.status(400).json({ success: false, message: 'This reset link is invalid or has expired' });
    }

    user.password = await bcrypt.hash(req.body.password, 10);
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    sendTokenResponse(user, 200, res);
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, logout, getMe, forgotPassword, resetPassword };
