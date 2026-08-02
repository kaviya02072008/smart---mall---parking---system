const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

let usePostgres = false;
let pool = null;

// Pre-computed bcrypt hashes
const adminPasswordHash = '$2a$10$c1ZymAxbsaPc0tLBUcJCo.2PT9qLCHIhrUpHcYTDP2AL1Feb4eRw6';
const securityPasswordHash = '$2a$10$TDqdTSKtJSGItxM1gMuEvuLlm5rx.drrrmBhFqAU18mUcgrc5d1EK';
const customerPasswordHash = '$2a$10$yb85c.yQNi2Ws2yDCRW0EObxOkqeMKttFriPtjvoIR2MuqUln9RSC';

// In-Memory Database Store for Instant Out-of-the-Box Fallback
const memoryStore = {
  users: [
    { id: 1, name: 'System Admin', email: 'admin@mallparking.com', password: adminPasswordHash, role: 'ADMIN', created_at: new Date() },
    { id: 2, name: 'Officer John (Gate 1)', email: 'security@mallparking.com', password: securityPasswordHash, role: 'SECURITY', created_at: new Date() },
    { id: 3, name: 'Alex Johnson', email: 'customer@gmail.com', password: customerPasswordHash, role: 'CUSTOMER', created_at: new Date() },
    { id: 4, name: 'Sarah Connor', email: 'sarah@gmail.com', password: customerPasswordHash, role: 'CUSTOMER', created_at: new Date() }
  ],
  vehicles: [
    { id: 1, user_id: 3, vehicle_number: 'KA-01-MJ-8821', vehicle_type: 'CAR', created_at: new Date() },
    { id: 2, user_id: 3, vehicle_number: 'KA-05-EV-1002', vehicle_type: 'EV', created_at: new Date() },
    { id: 3, user_id: 4, vehicle_number: 'MH-12-AB-3344', vehicle_type: 'SUV', created_at: new Date() }
  ],
  parking_slots: [
    // Floor 1
    { id: 1, floor: 1, slot_number: 'P1-A1', status: 'AVAILABLE' },
    { id: 2, floor: 1, slot_number: 'P1-A2', status: 'RESERVED' },
    { id: 3, floor: 1, slot_number: 'P1-A3', status: 'OCCUPIED' },
    { id: 4, floor: 1, slot_number: 'P1-A4', status: 'AVAILABLE' },
    { id: 5, floor: 1, slot_number: 'P1-A5', status: 'DISABLED' },
    { id: 6, floor: 1, slot_number: 'P1-A6', status: 'AVAILABLE' },
    { id: 7, floor: 1, slot_number: 'P1-A7', status: 'AVAILABLE' },
    { id: 8, floor: 1, slot_number: 'P1-A8', status: 'AVAILABLE' },
    { id: 9, floor: 1, slot_number: 'P1-B1', status: 'AVAILABLE' },
    { id: 10, floor: 1, slot_number: 'P1-B2', status: 'AVAILABLE' },
    { id: 11, floor: 1, slot_number: 'P1-B3', status: 'OCCUPIED' },
    { id: 12, floor: 1, slot_number: 'P1-B4', status: 'AVAILABLE' },
    // Floor 2
    { id: 13, floor: 2, slot_number: 'P2-A1', status: 'AVAILABLE' },
    { id: 14, floor: 2, slot_number: 'P2-A2', status: 'AVAILABLE' },
    { id: 15, floor: 2, slot_number: 'P2-A3', status: 'AVAILABLE' },
    { id: 16, floor: 2, slot_number: 'P2-A4', status: 'AVAILABLE' },
    { id: 17, floor: 2, slot_number: 'P2-B1', status: 'AVAILABLE' },
    { id: 18, floor: 2, slot_number: 'P2-B2', status: 'DISABLED' },
    { id: 19, floor: 2, slot_number: 'P2-B3', status: 'AVAILABLE' },
    { id: 20, floor: 2, slot_number: 'P2-B4', status: 'AVAILABLE' },
    // Floor 3
    { id: 21, floor: 3, slot_number: 'P3-A1', status: 'AVAILABLE' },
    { id: 22, floor: 3, slot_number: 'P3-A2', status: 'AVAILABLE' },
    { id: 23, floor: 3, slot_number: 'P3-A3', status: 'AVAILABLE' },
    { id: 24, floor: 3, slot_number: 'P3-A4', status: 'AVAILABLE' },
    { id: 25, floor: 3, slot_number: 'P3-B1', status: 'AVAILABLE' },
    { id: 26, floor: 3, slot_number: 'P3-B2', status: 'AVAILABLE' },
    // Floor 4
    { id: 27, floor: 4, slot_number: 'P4-A1', status: 'AVAILABLE' },
    { id: 28, floor: 4, slot_number: 'P4-A2', status: 'AVAILABLE' },
    { id: 29, floor: 4, slot_number: 'P4-A3', status: 'AVAILABLE' },
    { id: 30, floor: 4, slot_number: 'P4-A4', status: 'AVAILABLE' }
  ],
  bookings: [
    {
      id: 1,
      user_id: 3,
      slot_id: 2,
      vehicle_id: 1,
      duration: 3,
      amount: 150.00,
      qr_code: 'QR-BOOKING-1001-P1-A2',
      booking_time: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
      status: 'RESERVED'
    },
    {
      id: 2,
      user_id: 3,
      slot_id: 3,
      vehicle_id: 2,
      duration: 2,
      amount: 120.00,
      qr_code: 'QR-BOOKING-1002-P1-A3',
      booking_time: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      status: 'ACTIVE'
    },
    {
      id: 3,
      user_id: 4,
      slot_id: 11,
      vehicle_id: 3,
      duration: 4,
      amount: 240.00,
      qr_code: 'QR-BOOKING-1003-P1-B3',
      booking_time: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      status: 'ACTIVE'
    }
  ],
  entry_logs: [
    { id: 1, booking_id: 2, entry_time: new Date(Date.now() - 110 * 60 * 1000).toISOString() },
    { id: 2, booking_id: 3, entry_time: new Date(Date.now() - 50 * 60 * 1000).toISOString() }
  ],
  exit_logs: [],
  notifications: [
    { id: 1, user_id: 3, message: 'Your booking for slot P1-A2 was successful! Please scan your QR code at Gate 1.', created_at: new Date(Date.now() - 30 * 60 * 1000).toISOString() },
    { id: 2, user_id: 3, message: 'Vehicle KA-05-EV-1002 entered parking slot P1-A3.', created_at: new Date(Date.now() - 110 * 60 * 1000).toISOString() },
    { id: 3, user_id: 4, message: 'Vehicle MH-12-AB-3344 entered parking slot P1-B3.', created_at: new Date(Date.now() - 50 * 60 * 1000).toISOString() }
  ]
};

let userIdCounter = 5;
let vehicleIdCounter = 4;
let slotIdCounter = 31;
let bookingIdCounter = 4;
let logIdCounter = 3;
let notifIdCounter = 4;

const initDb = async () => {
  try {
    pool = new Pool({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'smart_mall_parking',
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'postgres',
      connectionTimeoutMillis: 1500
    });

    const client = await pool.connect();
    
    // Check & Create tables if using PostgreSQL
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS vehicles (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        vehicle_number VARCHAR(20) NOT NULL,
        vehicle_type VARCHAR(20) NOT NULL DEFAULT 'CAR',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS parking_slots (
        id SERIAL PRIMARY KEY,
        floor INT NOT NULL,
        slot_number VARCHAR(10) NOT NULL UNIQUE,
        status VARCHAR(20) NOT NULL DEFAULT 'AVAILABLE',
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS bookings (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        slot_id INT REFERENCES parking_slots(id) ON DELETE CASCADE,
        vehicle_id INT REFERENCES vehicles(id) ON DELETE SET NULL,
        duration INT NOT NULL,
        amount NUMERIC(10, 2) NOT NULL,
        qr_code TEXT NOT NULL UNIQUE,
        booking_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        status VARCHAR(20) NOT NULL DEFAULT 'RESERVED'
      );

      CREATE TABLE IF NOT EXISTS entry_logs (
        id SERIAL PRIMARY KEY,
        booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
        entry_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS exit_logs (
        id SERIAL PRIMARY KEY,
        booking_id INT REFERENCES bookings(id) ON DELETE CASCADE,
        exit_time TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INT REFERENCES users(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Seed default users if table is empty
    const userCheck = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count, 10) === 0) {
      await client.query(`
        INSERT INTO users (id, name, email, password, role) VALUES
        (1, 'System Admin', 'admin@mallparking.com', '${adminPasswordHash}', 'ADMIN'),
        (2, 'Officer John (Gate 1)', 'security@mallparking.com', '${securityPasswordHash}', 'SECURITY'),
        (3, 'Alex Johnson', 'customer@gmail.com', '${customerPasswordHash}', 'CUSTOMER'),
        (4, 'Sarah Connor', 'sarah@gmail.com', '${customerPasswordHash}', 'CUSTOMER')
        ON CONFLICT (id) DO NOTHING;
      `);
    }

    client.release();
    usePostgres = true;
    console.log('✅ Connected to PostgreSQL database & initialized tables successfully.');
  } catch (err) {
    usePostgres = false;
    console.log('⚡ PostgreSQL connection skipped/failed. Running with high-speed in-memory database store.');
  }
};

initDb();

module.exports = {
  isPostgres: () => usePostgres,
  query: async (text, params) => {
    if (usePostgres && pool) {
      return pool.query(text, params);
    }
    throw new Error('Fallback store handles operational methods natively');
  },
  store: memoryStore,
  counters: {
    nextUserId: () => userIdCounter++,
    nextVehicleId: () => vehicleIdCounter++,
    nextSlotId: () => slotIdCounter++,
    nextBookingId: () => bookingIdCounter++,
    nextLogId: () => logIdCounter++,
    nextNotifId: () => notifIdCounter++
  }
};
