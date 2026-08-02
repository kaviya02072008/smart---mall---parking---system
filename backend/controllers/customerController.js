const SlotModel = require('../models/slotModel');
const BookingModel = require('../models/bookingModel');
const UserModel = require('../models/userModel');
const LogModel = require('../models/logModel');
const QRService = require('../services/qrService');
const ResponseHandler = require('../utils/responseHandler');

class CustomerController {
  // GET /api/slots
  static async getSlots(req, res) {
    try {
      const slots = await SlotModel.getAllSlots();
      return ResponseHandler.success(res, 'Parking slots retrieved successfully.', { slots });
    } catch (error) {
      console.error('Error fetching slots:', error);
      return ResponseHandler.error(res, 'Failed to retrieve parking slots.', 500);
    }
  }

  // GET /api/slots/:floor
  static async getSlotsByFloor(req, res) {
    try {
      const floor = parseInt(req.params.floor, 10);
      if (isNaN(floor)) {
        return ResponseHandler.error(res, 'Invalid floor parameter.', 400);
      }
      const slots = await SlotModel.getSlotsByFloor(floor);
      return ResponseHandler.success(res, `Parking slots for floor ${floor} retrieved.`, { slots });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to retrieve slots for floor.', 500);
    }
  }

  // POST /api/bookings or /api/book
  static async createBooking(req, res) {
    try {
      const { slot_id, vehicle_number, vehicle_type = 'CAR', duration = 2 } = req.body;
      const user_id = req.user.id;

      if (!slot_id || !vehicle_number) {
        return ResponseHandler.error(res, 'slot_id and vehicle_number are required.', 400);
      }

      // Check slot existence and status
      const slot = await SlotModel.findById(slot_id);
      if (!slot) {
        return ResponseHandler.error(res, 'Parking slot not found.', 404);
      }

      if (slot.status !== 'AVAILABLE') {
        return ResponseHandler.error(res, `Slot ${slot.slot_number} is currently ${slot.status.toLowerCase()}. Please select an available slot.`, 400);
      }

      // Rates calculation per vehicle type
      const rates = { BIKE: 20, CAR: 50, EV: 40, SUV: 70 };
      const currentRate = rates[vehicle_type.toUpperCase()] || 50;
      const totalAmount = currentRate * duration;

      // Find or create vehicle record
      const existingVehicles = await UserModel.getVehiclesByUserId(user_id);
      let vehicle = existingVehicles.find(
        v => v.vehicle_number.toUpperCase() === vehicle_number.toUpperCase()
      );

      if (!vehicle) {
        vehicle = await UserModel.addVehicle({
          user_id,
          vehicle_number: vehicle_number.toUpperCase(),
          vehicle_type: vehicle_type.toUpperCase()
        });
      }

      // Generate unique QR code string & data URL
      const tempId = Math.floor(Math.random() * 9000) + 1000;
      const qrCodeString = QRService.generateBookingCode(tempId, slot.slot_number);
      const qrImage = await QRService.generateDataURL(qrCodeString);

      // Create Booking in DB
      const booking = await BookingModel.createBooking({
        user_id,
        slot_id: slot.id,
        vehicle_id: vehicle ? vehicle.id : null,
        duration,
        amount: totalAmount,
        qr_code: qrCodeString,
        status: 'RESERVED'
      });

      // Update Slot Status to 'RESERVED'
      await SlotModel.updateStatus(slot.id, 'RESERVED');

      // Create Customer Notification
      const notifMsg = `Your booking for slot ${slot.slot_number} was successful! Please scan your QR code at the security gate.`;
      await LogModel.createNotification(user_id, notifMsg);

      // Emit Socket.IO real-time event
      const io = req.app.get('io');
      if (io) {
        io.emit('slot_updated', { slot_id: slot.id, status: 'RESERVED' });
        io.emit('booking_created', { booking_id: booking.id, slot_number: slot.slot_number });
      }

      const fullBookingDetails = {
        ...booking,
        slot_number: slot.slot_number,
        floor: slot.floor,
        vehicle_number: vehicle_number.toUpperCase(),
        vehicle_type: vehicle_type.toUpperCase(),
        customer_name: req.user.name,
        customer_email: req.user.email,
        qr_image: qrImage
      };

      return ResponseHandler.success(res, 'Booking created successfully.', { booking: fullBookingDetails }, 201);
    } catch (error) {
      console.error('Error creating booking:', error);
      return ResponseHandler.error(res, 'Internal server error while creating booking.', 500);
    }
  }

  // GET /api/bookings/history or /api/history
  static async getHistory(req, res) {
    try {
      const history = await BookingModel.getHistoryByUserId(req.user.id);
      
      // Enrich bookings with base64 QR data URLs for rendering
      const enrichedHistory = await Promise.all(
        history.map(async item => {
          let qr_image = null;
          try {
            qr_image = await QRService.generateDataURL(item.qr_code);
          } catch (e) {
            qr_image = null;
          }
          return { ...item, qr_image };
        })
      );

      return ResponseHandler.success(res, 'Booking history retrieved.', { history: enrichedHistory });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to fetch booking history.', 500);
    }
  }

  // GET /api/profile
  static async getCustomerProfile(req, res) {
    try {
      const user = await UserModel.findById(req.user.id);
      const vehicles = await UserModel.getVehiclesByUserId(req.user.id);
      const notifications = await LogModel.getNotificationsByUserId(req.user.id);

      return ResponseHandler.success(res, 'Customer profile data retrieved.', {
        user,
        vehicles,
        notifications
      });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to fetch customer profile data.', 500);
    }
  }

  // POST /api/vehicle
  static async addVehicle(req, res) {
    try {
      const { vehicle_number, vehicle_type = 'CAR' } = req.body;
      if (!vehicle_number) {
        return ResponseHandler.error(res, 'vehicle_number is required.', 400);
      }

      const vehicle = await UserModel.addVehicle({
        user_id: req.user.id,
        vehicle_number: vehicle_number.toUpperCase(),
        vehicle_type: vehicle_type.toUpperCase()
      });

      return ResponseHandler.success(res, 'Vehicle registered successfully.', { vehicle }, 201);
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to add vehicle.', 500);
    }
  }

  // POST /api/qr/generate
  static async generateQR(req, res) {
    try {
      const { qr_code } = req.body;
      if (!qr_code) {
        return ResponseHandler.error(res, 'qr_code string is required.', 400);
      }

      const qr_image = await QRService.generateDataURL(qr_code);
      return ResponseHandler.success(res, 'QR Code generated.', { qr_code, qr_image });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to generate QR code image.', 500);
    }
  }
}

module.exports = CustomerController;
