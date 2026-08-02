const db = require('../config/db');

class BookingModel {
  static async createBooking({ user_id, slot_id, vehicle_id, duration, amount, qr_code, status = 'RESERVED' }) {
    const res = await db.query(
      `INSERT INTO bookings (user_id, slot_id, vehicle_id, duration, amount, qr_code, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [user_id, slot_id, vehicle_id, duration, amount, qr_code, status]
    );
    return res.rows[0];
  }

  static async findById(id) {
    const res = await db.query(
      `SELECT b.*, s.slot_number, s.floor, u.name AS customer_name, u.email AS customer_email,
              v.vehicle_number, v.vehicle_type
       FROM bookings b
       JOIN parking_slots s ON b.slot_id = s.id
       JOIN users u ON b.user_id = u.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       WHERE b.id = $1`,
      [id]
    );
    return res.rows[0] || null;
  }

  static async findByQRCode(qr_code) {
    const res = await db.query(
      `SELECT b.*, s.slot_number, s.floor, u.name AS customer_name, u.email AS customer_email,
              v.vehicle_number, v.vehicle_type
       FROM bookings b
       JOIN parking_slots s ON b.slot_id = s.id
       JOIN users u ON b.user_id = u.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       WHERE b.qr_code = $1`,
      [qr_code]
    );
    return res.rows[0] || null;
  }

  static async getHistoryByUserId(user_id) {
    const res = await db.query(
      `SELECT b.*, s.slot_number, s.floor, v.vehicle_number, v.vehicle_type
       FROM bookings b
       JOIN parking_slots s ON b.slot_id = s.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       WHERE b.user_id = $1
       ORDER BY b.id DESC`,
      [user_id]
    );
    return res.rows;
  }

  static async getAllBookings() {
    const res = await db.query(
      `SELECT b.*, s.slot_number, s.floor, u.name AS customer_name, u.email AS customer_email,
              v.vehicle_number, v.vehicle_type
       FROM bookings b
       JOIN parking_slots s ON b.slot_id = s.id
       JOIN users u ON b.user_id = u.id
       LEFT JOIN vehicles v ON b.vehicle_id = v.id
       ORDER BY b.id DESC`
    );
    return res.rows;
  }

  static async updateStatus(id, status) {
    const res = await db.query(
      'UPDATE bookings SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    return res.rows[0] || null;
  }

  static async deleteBooking(id) {
    const res = await db.query('DELETE FROM bookings WHERE id = $1 RETURNING *', [id]);
    return res.rows[0] || null;
  }

  static async getRevenueStats() {
    const res = await db.query(`
      SELECT
        COUNT(*)::int AS todays_bookings,
        COALESCE(SUM(CASE WHEN DATE(booking_time) = CURRENT_DATE THEN amount ELSE 0 END), 0)::float AS todays_revenue,
        COALESCE(SUM(amount), 0)::float AS total_revenue
      FROM bookings
      WHERE status != 'CANCELLED'
    `);
    return res.rows[0];
  }

  static async getVehicleTypeStats() {
    const res = await db.query(`
      SELECT
        COALESCE(v.vehicle_type, 'CAR') AS vehicle_type,
        COUNT(b.id)::int AS total_bookings,
        COALESCE(SUM(b.amount), 0)::float AS revenue
      FROM bookings b
      LEFT JOIN vehicles v ON b.vehicle_id = v.id
      GROUP BY COALESCE(v.vehicle_type, 'CAR')
    `);
    return res.rows;
  }
}

module.exports = BookingModel;
