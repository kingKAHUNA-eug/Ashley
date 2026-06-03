const express = require('express');
const router  = express.Router();
const { login, logout, me } = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// POST /api/auth/login  — public
router.post('/login', login);

// POST /api/auth/logout — protected
router.post('/logout', authMiddleware, logout);

// GET  /api/auth/me     — protected
router.get('/me', authMiddleware, me);

module.exports = router;
