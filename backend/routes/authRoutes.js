const express = require('express');
const router = express.Router();
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');

// Auth endpoints
router.post('/auth/register', AuthController.register);
router.post('/register', AuthController.register);

router.post('/auth/login', AuthController.login);
router.post('/login', AuthController.login);

router.post('/auth/logout', AuthController.logout);
router.post('/logout', AuthController.logout);

router.get('/auth/profile', authMiddleware, AuthController.getProfile);
router.get('/profile', authMiddleware, AuthController.getProfile);

module.exports = router;
