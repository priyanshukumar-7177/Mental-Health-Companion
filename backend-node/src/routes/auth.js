/**
 * Authentication routes.
 */

const express = require('express');
const { register, login, refreshToken } = require('../controllers/authController');

const router = express.Router();

// POST /api/auth/register
router.post('/register', register);

// POST /api/auth/login
router.post('/login', login);

// POST /api/auth/refresh
router.post('/refresh', refreshToken);

module.exports = router;
