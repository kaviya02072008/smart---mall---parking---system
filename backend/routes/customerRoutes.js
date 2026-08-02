const express = require('express');
const router = express.Router();
const CustomerController = require('../controllers/customerController');
const authMiddleware = require('../middleware/authMiddleware');

// Public slot listing
router.get('/slots', CustomerController.getSlots);
router.get('/slots/:floor', CustomerController.getSlotsByFloor);

// Protected Customer endpoints
router.post('/bookings', authMiddleware, CustomerController.createBooking);
router.post('/book', authMiddleware, CustomerController.createBooking);

router.get('/bookings/history', authMiddleware, CustomerController.getHistory);
router.get('/history', authMiddleware, CustomerController.getHistory);

router.get('/profile', authMiddleware, CustomerController.getCustomerProfile);
router.put('/profile', authMiddleware, CustomerController.getCustomerProfile); // Alias for update/view

router.post('/vehicle', authMiddleware, CustomerController.addVehicle);
router.post('/qr/generate', CustomerController.generateQR);

module.exports = router;
