const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  database: process.env.DB_NAME || 'smart_mall_parking',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 3000,
});

// Helper function to initialize database tables and seed data
const initializeDatabase = async () => {
  let client;
  try {
    client = await pool.connect();

    // Read and run schema.sql
    const schemaPath = path.join(__dirname, '../database/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await client.query(schemaSql);
      console.log('✅ PostgreSQL Schema initialized successfully.');
    }

    // Check if users table has records; if not, execute seed.sql
    const userCheck = await client.query('SELECT COUNT(*) FROM users');
    if (parseInt(userCheck.rows[0].count, 10) === 0) {
      const seedPath = path.join(__dirname, '../database/seed.sql');
      if (fs.existsSync(seedPath)) {
        const seedSql = fs.readFileSync(seedPath, 'utf8');
        await client.query(seedSql);
        console.log('🌱 Demo dataset seeded into PostgreSQL successfully.');
      }
    } else {
      console.log('ℹ️ Database already contains data. Skipping seeding.');
    }
  } catch (err) {
    console.error('❌ Error during PostgreSQL initialization:', err.message);
  } finally {
    if (client) client.release();
  }
};

// Initialize DB on module load
initializeDatabase();

module.exports = {
  pool,
  query: (text, params) => pool.query(text, params),
  getClient: () => pool.connect(),
};
