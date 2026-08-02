const db = require('../config/db');

class SlotModel {
  static async getAllSlots() {
    const res = await db.query(
      'SELECT id, floor, slot_number, status, created_at FROM parking_slots ORDER BY floor ASC, id ASC'
    );
    return res.rows;
  }

  static async getSlotsByFloor(floor) {
    const res = await db.query(
      'SELECT id, floor, slot_number, status, created_at FROM parking_slots WHERE floor = $1 ORDER BY id ASC',
      [floor]
    );
    return res.rows;
  }

  static async findById(id) {
    const res = await db.query('SELECT * FROM parking_slots WHERE id = $1', [id]);
    return res.rows[0] || null;
  }

  static async updateStatus(id, status) {
    const res = await db.query(
      'UPDATE parking_slots SET status = $1 WHERE id = $2 RETURNING *',
      [status, id]
    );
    return res.rows[0] || null;
  }

  static async createSlot({ floor, slot_number, status = 'AVAILABLE' }) {
    const res = await db.query(
      'INSERT INTO parking_slots (floor, slot_number, status) VALUES ($1, $2, $3) RETURNING *',
      [floor, slot_number, status]
    );
    return res.rows[0];
  }

  static async deleteSlot(id) {
    const res = await db.query('DELETE FROM parking_slots WHERE id = $1 RETURNING *', [id]);
    return res.rows[0] || null;
  }

  static async getStats() {
    const res = await db.query(`
      SELECT
        COUNT(*)::int AS total_slots,
        COUNT(CASE WHEN status = 'AVAILABLE' THEN 1 END)::int AS available_slots,
        COUNT(CASE WHEN status = 'RESERVED' THEN 1 END)::int AS reserved_slots,
        COUNT(CASE WHEN status = 'OCCUPIED' THEN 1 END)::int AS occupied_slots,
        COUNT(CASE WHEN status = 'DISABLED' THEN 1 END)::int AS disabled_slots
      FROM parking_slots
    `);
    return res.rows[0];
  }

  static async getFloorUsage() {
    const res = await db.query(`
      SELECT
        floor,
        COUNT(*)::int AS total_slots,
        COUNT(CASE WHEN status = 'OCCUPIED' THEN 1 END)::int AS occupied_slots,
        COUNT(CASE WHEN status = 'RESERVED' THEN 1 END)::int AS reserved_slots,
        COUNT(CASE WHEN status = 'AVAILABLE' THEN 1 END)::int AS available_slots
      FROM parking_slots
      GROUP BY floor
      ORDER BY floor ASC
    `);
    return res.rows;
  }
}

module.exports = SlotModel;
