const bcrypt = require('bcryptjs');
const SlotModel = require('../models/slotModel');
const UserModel = require('../models/userModel');
const BookingModel = require('../models/bookingModel');
const LogModel = require('../models/logModel');
const ResponseHandler = require('../utils/responseHandler');

class AdminController {
  // GET /api/admin/dashboard
  static async getDashboard(req, res) {
    try {
      const slotStats = await SlotModel.getStats();
      const revenueStats = await BookingModel.getRevenueStats();

      const recentBookings = (await BookingModel.getAllBookings()).slice(0, 5);
      const recentEntries = await LogModel.getRecentEntries(5);
      const recentExits = await LogModel.getRecentExits(5);

      const stats = {
        ...slotStats,
        ...revenueStats
      };

      return ResponseHandler.success(res, 'Admin dashboard stats retrieved.', {
        stats,
        recent_activity: {
          bookings: recentBookings,
          entries: recentEntries,
          exits: recentExits
        }
      });
    } catch (error) {
      console.error('Error fetching admin dashboard:', error);
      return ResponseHandler.error(res, 'Failed to fetch admin dashboard statistics.', 500);
    }
  }

  // GET /api/admin/users
  static async getUsers(req, res) {
    try {
      const users = await UserModel.getAllUsers();
      return ResponseHandler.success(res, 'User list retrieved.', { users });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to fetch user list.', 500);
    }
  }

  // POST /api/admin/users
  static async createUser(req, res) {
    try {
      const { name, email, password, role = 'SECURITY' } = req.body;
      if (!name || !email || !password) {
        return ResponseHandler.error(res, 'Name, email, and password are required.', 400);
      }

      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return ResponseHandler.error(res, 'User with this email already exists.', 400);
      }

      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      const newUser = await UserModel.createUser({
        name,
        email,
        password: hashedPassword,
        role: role.toUpperCase()
      });

      return ResponseHandler.success(res, 'Staff member created successfully.', { user: newUser }, 201);
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to create user.', 500);
    }
  }

  // DELETE /api/admin/users/:id
  static async deleteUser(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      if (id === req.user.id) {
        return ResponseHandler.error(res, 'Admin cannot delete their own active account.', 400);
      }

      const deleted = await UserModel.deleteUser(id);
      if (!deleted) {
        return ResponseHandler.error(res, 'User not found.', 404);
      }

      return ResponseHandler.success(res, 'User deleted successfully.');
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to delete user.', 500);
    }
  }

  // GET /api/admin/bookings
  static async getBookings(req, res) {
    try {
      const bookings = await BookingModel.getAllBookings();
      return ResponseHandler.success(res, 'Master bookings log retrieved.', { bookings });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to fetch bookings log.', 500);
    }
  }

  // DELETE /api/admin/booking/:id
  static async deleteBooking(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      const booking = await BookingModel.findById(id);

      if (!booking) {
        return ResponseHandler.error(res, 'Booking not found.', 404);
      }

      // If slot is reserved/occupied, release back to AVAILABLE
      await SlotModel.updateStatus(booking.slot_id, 'AVAILABLE');
      await BookingModel.deleteBooking(id);

      const io = req.app.get('io');
      if (io) {
        io.emit('slot_updated', { slot_id: booking.slot_id, status: 'AVAILABLE' });
      }

      return ResponseHandler.success(res, 'Booking cancelled and parking slot released to AVAILABLE.');
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to cancel booking.', 500);
    }
  }

  // GET /api/admin/slots
  static async getSlots(req, res) {
    try {
      const slots = await SlotModel.getAllSlots();
      return ResponseHandler.success(res, 'Slots list retrieved.', { slots });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to fetch slots.', 500);
    }
  }

  // POST /api/admin/slot
  static async createSlot(req, res) {
    try {
      const { floor, slot_number, status = 'AVAILABLE' } = req.body;
      if (!floor || !slot_number) {
        return ResponseHandler.error(res, 'Floor and slot_number are required.', 400);
      }

      const slot = await SlotModel.createSlot({
        floor: parseInt(floor, 10),
        slot_number: slot_number.trim().toUpperCase(),
        status: status.toUpperCase()
      });

      const io = req.app.get('io');
      if (io) {
        io.emit('slot_updated', { slot_id: slot.id, status: slot.status });
      }

      return ResponseHandler.success(res, 'Parking slot created.', { slot }, 201);
    } catch (error) {
      console.error('Error creating slot:', error);
      return ResponseHandler.error(res, 'Failed to create slot. Slot number may already exist.', 400);
    }
  }

  // PUT /api/admin/slot/:id
  static async updateSlot(req, res) {
    try {
      const id = parseInt(req.params.id, 10);
      const { status } = req.body;

      if (!status) {
        return ResponseHandler.error(res, 'Status is required.', 400);
      }

      const updated = await SlotModel.updateStatus(id, status.toUpperCase());
      if (!updated) {
        return ResponseHandler.error(res, 'Slot not found.', 404);
      }

      const io = req.app.get('io');
      if (io) {
        io.emit('slot_updated', { slot_id: id, status: updated.status });
      }

      return ResponseHandler.success(res, 'Slot status updated.', { slot: updated });
    } catch (error) {
      return ResponseHandler.error(res, 'Failed to update slot status.', 500);
    }
  }

  // GET /api/admin/analytics
  static async getAnalytics(req, res) {
    try {
      const floorUsage = await SlotModel.getFloorUsage();
      const vehicleTypeStats = await BookingModel.getVehicleTypeStats();

      return ResponseHandler.success(res, 'Analytics data retrieved.', {
        floor_usage: floorUsage,
        vehicle_type_stats: vehicleTypeStats
      });
    } catch (error) {
      console.error('Error fetching analytics:', error);
      return ResponseHandler.error(res, 'Failed to fetch analytics data.', 500);
    }
  }
}

module.exports = AdminController;
