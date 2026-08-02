const express = require('express');
const router = express.Router();
const SecurityController = require('../controllers/securityController');
const AuthController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Security Login
router.post('/login', AuthController.login);

// Protected Security Endpoints (SECURITY or ADMIN)
router.use(authMiddleware);
router.use(roleMiddleware('SECURITY', 'ADMIN'));

router.get('/dashboard', SecurityController.getDashboard);
router.post('/scan', SecurityController.scanQR);
router.post('/approve', SecurityController.approveEntry);
router.post('/reject', SecurityController.rejectEntry);
router.post('/exit', SecurityController.processExit);

module.exports = router;
