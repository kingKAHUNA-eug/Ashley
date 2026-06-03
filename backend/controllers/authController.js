const bcrypt = require('bcryptjs');
const { getUserByUsername } = require('../models/User');

// POST /api/auth/login
const login = async (req, res) => {
  try {
    const { Username, Password } = req.body;

    if (!Username || !Password) {
      return res.status(400).json({ message: 'Username and Password are required.' });
    }

    const user = await getUserByUsername(Username);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    const match = await bcrypt.compare(Password, user.Password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    req.session.user = {
      UserID:     user.UserID,
      Username:   user.Username,
      EmployeeID: user.EmployeeID,
    };

    return res.status(200).json({ message: 'Login successful.' });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ message: 'Server error.' });
  }
};

// POST /api/auth/logout
const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ message: 'Could not log out.' });
    }
    res.clearCookie('connect.sid');
    return res.status(200).json({ message: 'Logged out.' });
  });
};

// GET /api/auth/me
const me = (req, res) => {
  return res.status(200).json(req.session.user);
};

module.exports = { login, logout, me };
