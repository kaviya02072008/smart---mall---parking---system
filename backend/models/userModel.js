const db = require('../config/db');

class UserModel {
  static async findByEmail(email) {
    const res = await db.query('SELECT * FROM users WHERE email = $1', [email]);
    return res.rows[0] || null;
  }

  static async findById(id) {
    const res = await db.query(
      'SELECT id, name, email, role, created_at FROM users WHERE id = $1',
      [id]
    );
    return res.rows[0] || null;
  }

  static async createUser({ name, email, password, role = 'CUSTOMER' }) {
    const res = await db.query(
      'INSERT INTO users (name, email, password, role) VALUES ($1, $2, $3, $4) RETURNING id, name, email, role, created_at',
      [name, email, password, role]
    );
    return res.rows[0];
  }

  static async getAllUsers() {
    const res = await db.query(
      'SELECT id, name, email, role, created_at FROM users ORDER BY id ASC'
    );
    return res.rows;
  }

  static async deleteUser(id) {
    const res = await db.query('DELETE FROM users WHERE id = $1 RETURNING *', [id]);
    return res.rows[0] || null;
  }

  // Vehicles related to user
  static async addVehicle({ user_id, vehicle_number, vehicle_type }) {
    const res = await db.query(
      'INSERT INTO vehicles (user_id, vehicle_number, vehicle_type) VALUES ($1, $2, $3) RETURNING *',
      [user_id, vehicle_number, vehicle_type]
    );
    return res.rows[0];
  }

  static async getVehiclesByUserId(user_id) {
    const res = await db.query(
      'SELECT * FROM vehicles WHERE user_id = $1 ORDER BY id DESC',
      [user_id]
    );
    return res.rows;
  }
}

module.exports = UserModel;
