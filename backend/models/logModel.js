const db = require('../config/db');

class LogModel {
  static async createEntryLog(booking_id) {
    const res = await db.query(
      'INSERT INTO entry_logs (booking_id) VALUES ($1) RETURNING *',
      [booking_id]
    );
    return res.rows[0];
  }

  static async createExitLog(booking_id) {
    const res = await db.query(
      'INSERT INTO exit_logs (booking_id) VALUES ($1) RETURNING *',
      [booking_id]
    );
    return res.rows[0];
  }

  static async createNotification(user_id, message) {
    const res = await db.query(
      'INSERT INTO notifications (user_id, message) VALUES ($1, $2) RETURNING *',
      [user_id, message]
    );
    return res.rows[0];
  }

  static async getNotificationsByUserId(user_id) {
    const res = await db.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY id DESC LIMIT 20',
      [user_id]
    );
    return res.rows;
  }

  static async getRecentEntries(limit = 5) {
    const res = await db.query(
      `SELECT el.*, s.slot_number, u.name AS customer_name
       FROM entry_logs el
       JOIN bookings b ON el.booking_id = b.id
       JOIN parking_slots s ON b.slot_id = s.id
       JOIN users u ON b.user_id = u.id
       ORDER BY el.id DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows;
  }

  static async getRecentExits(limit = 5) {
    const res = await db.query(
      `SELECT xl.*, s.slot_number, u.name AS customer_name
       FROM exit_logs xl
       JOIN bookings b ON xl.booking_id = b.id
       JOIN parking_slots s ON b.slot_id = s.id
       JOIN users u ON b.user_id = u.id
       ORDER BY xl.id DESC
       LIMIT $1`,
      [limit]
    );
    return res.rows;
  }
}

module.exports = LogModel;
