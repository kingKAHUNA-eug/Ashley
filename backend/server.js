require('dotenv').config();
const express        = require('express');
const cors           = require('cors');
const session        = require('express-session');
const authMiddleware = require('./middleware/authMiddleware');

const authRoutes       = require('./routes/authRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const positionRoutes   = require('./routes/positionRoutes');
const employeeRoutes   = require('./routes/employeeRoutes');
const userRoutes       = require('./routes/userRoutes');
const reportRoutes     = require('./routes/reportRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──────────────────────────────────────────────
app.use(cors({
  origin:      'http://localhost:3000',
  credentials: true,
}));

app.use(express.json());

app.use(session({
  secret:            process.env.SESSION_SECRET || 'hrms_secret',
  resave:            false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    secure:   false,      // set true in production with HTTPS
    maxAge:   8 * 60 * 60 * 1000, // 8 hours
  },
}));

// ── Routes ──────────────────────────────────────────────────
// Auth routes (login is public; logout + me are protected inside the router)
app.use('/api/auth', authRoutes);

// All remaining routes are protected by authMiddleware
app.use('/api/departments', authMiddleware, departmentRoutes);
app.use('/api/positions',   authMiddleware, positionRoutes);
app.use('/api/employees',   authMiddleware, employeeRoutes);
app.use('/api/users',       authMiddleware, userRoutes);
app.use('/api/reports',     authMiddleware, reportRoutes);

// ── 404 catch-all ───────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// ── Global error handler ────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

// ── Start server ────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`HRMS backend running on http://localhost:${PORT}`);
});
