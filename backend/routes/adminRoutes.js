const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All Admin Endpoints require Admin Role
router.use(authMiddleware);
router.use(roleMiddleware('ADMIN'));

router.get('/dashboard', AdminController.getDashboard);

// User & Staff Management
router.get('/users', AdminController.getUsers);
router.post('/users', AdminController.createUser);
router.delete('/users/:id', AdminController.deleteUser);

// Booking Audit & Cancel
router.get('/bookings', AdminController.getBookings);
router.delete('/booking/:id', AdminController.deleteBooking);

// Slot Management
router.get('/slots', AdminController.getSlots);
router.post('/slot', AdminController.createSlot);
router.put('/slot/:id', AdminController.updateSlot);

// Analytics & Reports
router.get('/analytics', AdminController.getAnalytics);

module.exports = router;
