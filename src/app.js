/**
 * Express App Setup
 * Configures middleware and mounts all routes.
 */

const express = require('express');
const authRoutes = require('./routes/authRoutes');
const classRoutes = require('./routes/classRoutes');
const studentsRoutes = require('./routes/studentsRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');

const app = express();

// Parse JSON request bodies
app.use(express.json());

// ===== ROUTES =====
// Each route file handles a specific part of the API

app.use('/auth', authRoutes);
app.use('/class', classRoutes);
app.use('/students', studentsRoutes);
app.use('/attendance', attendanceRoutes);

// Health check - useful for deployment
app.get('/health', (req, res) => {
  res.json({ success: true, data: { status: 'ok' } });
});

// 404 - route not found
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handler - catches any unhandled errors
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    error: err.message || 'Server error',
  });
});

module.exports = app;
