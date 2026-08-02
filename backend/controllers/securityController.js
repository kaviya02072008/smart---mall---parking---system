const BookingModel = require('../models/bookingModel');
const SlotModel = require('../models/slotModel');
const LogModel = require('../models/logModel');
const QRService = require('../services/qrService');
const ResponseHandler = require('../utils/responseHandler');

class SecurityController {
  // GET /api/security/dashboard
  static async getDashboard(req, res) {
    try {
      const allSlots = await SlotModel.getAllSlots();
      const occupiedSlots = allSlots.filter(s => s.status === 'OCCUPIED');
      const allBookings = await BookingModel.getAllBookings();
      const reservedBookings = allBookings.filter(b => b.status === 'RESERVED');
      const activeBookings = allBookings.filter(b => b.status === 'ACTIVE');

      return ResponseHandler.success(res, 'Security overview retrieved.', {
        stats: {
          occupied_count: occupiedSlots.length,
          reserved_count: reservedBookings.length,
          active_count: activeBookings.length
        },
        occupied_slots: occupiedSlots,
        reserved_bookings: reservedBookings
      });
    } catch (error) {
      console.error('Error in security dashboard:', error);
      return ResponseHandler.error(res, 'Failed to fetch security dashboard overview.', 500);
    }
  }

  // POST /api/security/scan
  static async scanQR(req, res) {
    try {
      const { qr_code } = req.body;
      if (!qr_code) {
        return ResponseHandler.error(res, 'QR Code string is required for scanning.', 400);
      }

      const booking = await BookingModel.findByQRCode(qr_code.trim());
      if (!booking) {
        return ResponseHandler.error(res, 'No valid booking found for this QR code.', 404);
      }

      // Generate base64 QR image DataURL for verification display
      const qr_image = await QRService.generateDataURL(booking.qr_code);

      return ResponseHandler.success(res, 'QR Code verified successfully.', {
        booking: {
          ...booking,
          qr_image
        }
      });
    } catch (error) {
      console.error('Error scanning QR:', error);
      return ResponseHandler.error(res, 'Failed to process QR scan.', 500);
    }
  }

  // POST /api/security/approve
  static async approveEntry(req, res) {
    try {
      const { booking_id } = req.body;
      if (!booking_id) {
        return ResponseHandler.error(res, 'booking_id is required.', 400);
      }

      const booking = await BookingModel.findById(booking_id);
      if (!booking) {
        return ResponseHandler.error(res, 'Booking record not found.', 404);
      }

      if (booking.status === 'ACTIVE') {
        return ResponseHandler.error(res, 'Vehicle entry is already approved for this booking.', 400);
      }

      if (booking.status === 'COMPLETED' || booking.status === 'CANCELLED') {
        return ResponseHandler.error(res, `Cannot approve entry. Booking is ${booking.status.toLowerCase()}.`, 400);
      }

      // 1. Update Booking status to 'ACTIVE'
      await BookingModel.updateStatus(booking.id, 'ACTIVE');

      // 2. Update Slot status to 'OCCUPIED'
      await SlotModel.updateStatus(booking.slot_id, 'OCCUPIED');

      // 3. Store Entry Time in entry_logs
      await LogModel.createEntryLog(booking.id);

      // 4. Create customer notification
      const notifMsg = `Vehicle ${booking.vehicle_number || ''} entered parking slot ${booking.slot_number}.`;
      await LogModel.createNotification(booking.user_id, notifMsg);

      // 5. Emit real-time Socket.IO events
      const io = req.app.get('io');
      if (io) {
        io.emit('slot_updated', { slot_id: booking.slot_id, status: 'OCCUPIED' });
        io.emit('entry_approved', { booking_id: booking.id, slot_number: booking.slot_number });
      }

      return ResponseHandler.success(res, 'Vehicle entry approved successfully. Slot is now OCCUPIED.', {
        booking_id: booking.id,
        slot_id: booking.slot_id,
        slot_number: booking.slot_number,
        entry_time: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error approving entry:', error);
      return ResponseHandler.error(res, 'Internal server error while approving entry.', 500);
    }
  }

  // POST /api/security/reject
  static async rejectEntry(req, res) {
    try {
      const { booking_id, reason = 'Entry rejected at security gate' } = req.body;
      if (!booking_id) {
        return ResponseHandler.error(res, 'booking_id is required.', 400);
      }

      const booking = await BookingModel.findById(booking_id);
      if (!booking) {
        return ResponseHandler.error(res, 'Booking record not found.', 404);
      }

      await LogModel.createNotification(booking.user_id, `Entry rejected for slot ${booking.slot_number}. Reason: ${reason}`);

      return ResponseHandler.success(res, 'Vehicle entry rejected.', { booking_id, reason });
    } catch (error) {
      return ResponseHandler.error(res, 'Error recording entry rejection.', 500);
    }
  }

  // POST /api/security/exit
  static async processExit(req, res) {
    try {
      const { booking_id, slot_id } = req.body;
      let targetBooking = null;

      if (booking_id) {
        targetBooking = await BookingModel.findById(booking_id);
      } else if (slot_id) {
        const allBookings = await BookingModel.getAllBookings();
        targetBooking = allBookings.find(b => b.slot_id === parseInt(slot_id, 10) && b.status === 'ACTIVE');
      }

      if (!targetBooking) {
        // Fallback: If only slot_id provided, locate slot and reset status to AVAILABLE
        if (slot_id) {
          const updatedSlot = await SlotModel.updateStatus(slot_id, 'AVAILABLE');
          const io = req.app.get('io');
          if (io) {
            io.emit('slot_updated', { slot_id: parseInt(slot_id, 10), status: 'AVAILABLE' });
            io.emit('vehicle_exited', { slot_id: parseInt(slot_id, 10) });
          }
          return ResponseHandler.success(res, `Vehicle exited. Slot ${updatedSlot ? updatedSlot.slot_number : slot_id} released to AVAILABLE.`);
        }
        return ResponseHandler.error(res, 'Active booking or slot not found for processing exit.', 404);
      }

      // 1. Update Booking status to 'COMPLETED'
      await BookingModel.updateStatus(targetBooking.id, 'COMPLETED');

      // 2. Update Slot status to 'AVAILABLE'
      await SlotModel.updateStatus(targetBooking.slot_id, 'AVAILABLE');

      // 3. Store Exit Time in exit_logs
      await LogModel.createExitLog(targetBooking.id);

      // 4. Create customer notification
      const notifMsg = `Vehicle ${targetBooking.vehicle_number || ''} exited parking slot ${targetBooking.slot_number}. Thank you for visiting!`;
      await LogModel.createNotification(targetBooking.user_id, notifMsg);

      // 5. Emit real-time Socket.IO events
      const io = req.app.get('io');
      if (io) {
        io.emit('slot_updated', { slot_id: targetBooking.slot_id, status: 'AVAILABLE' });
        io.emit('vehicle_exited', { booking_id: targetBooking.id, slot_number: targetBooking.slot_number });
      }

      return ResponseHandler.success(res, `Vehicle exited. Slot ${targetBooking.slot_number} is now AVAILABLE.`, {
        booking_id: targetBooking.id,
        slot_number: targetBooking.slot_number,
        exit_time: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error processing exit:', error);
      return ResponseHandler.error(res, 'Internal server error processing vehicle exit.', 500);
    }
  }
}

module.exports = SecurityController;
