# Smart Mall Parking Management System - Installation Guide

## Prerequisites
- Node.js (v18 or higher)
- npm (v9 or higher)
- PostgreSQL (Optional: system automatically falls back to an integrated high-performance memory store with seed data if PostgreSQL is offline)

---

## Quick Start (Out-of-the-Box Mode)

### Step 1: Install Dependencies
Run the command below from the root directory to install dependencies for both backend and frontend:
```bash
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Step 2: Start Backend Server
```bash
cd backend
npm run dev
```
The Express & Socket.IO server will start on `http://localhost:5000`.

### Step 3: Start Frontend Client
In a new terminal:
```bash
cd frontend
npm run dev
```
The React Vite app will open at `http://localhost:3000`.

---

## PostgreSQL Database Setup (Optional Production Database)

1. Create a PostgreSQL database:
```sql
CREATE DATABASE smart_mall_parking;
```

2. Execute SQL Schema and Seed files:
```bash
psql -U postgres -d smart_mall_parking -f database/schema.sql
psql -U postgres -d smart_mall_parking -f database/seeds.sql
```

3. Update `backend/.env` credentials:
```env
PORT=5000
JWT_SECRET=super_secret_jwt_key_smart_mall_parking_2026
DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_mall_parking
DB_USER=postgres
DB_PASSWORD=postgres
```

---

## Default Login Credentials

| Role | Email | Password | Portal |
| :--- | :--- | :--- | :--- |
| **CUSTOMER** | `customer@gmail.com` | `customer123` | `/customer` |
| **SECURITY** | `security@mallparking.com` | `security123` | `/security` |
| **ADMIN** | `admin@mallparking.com` | `admin123` | `/admin` |
