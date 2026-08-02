# Smart Mall Vehicle Parking Management System - Backend API

Production-ready MVC Backend for Smart Mall Parking built with Node.js, Express.js, PostgreSQL, JWT Authentication, bcrypt, Socket.IO, QR Code generation, and Multer file upload handling.

## 🚀 Features

- **MVC Architecture**: Clean separation of Models (`models/`), Views (REST API JSON), and Controllers (`controllers/`).
- **PostgreSQL Database**: Complete relational schema with 7 tables: `users`, `vehicles`, `parking_slots`, `bookings`, `entry_logs`, `exit_logs`, and `notifications`.
- **JWT & Role-based Security**: Secure authentication for `CUSTOMER`, `SECURITY`, and `ADMIN` roles with bcrypt password hashing.
- **Real-time Synchronization**: Socket.IO events (`slot_updated`, `booking_created`, `entry_approved`, `vehicle_exited`) updating all connected dashboards instantaneously.
- **QR Code Engine**: Base64 QR code generation for digital passes and security gate scanning.
- **Automated Seeding**: Auto-initializes PostgreSQL tables and demo dataset on startup.

---

## 🛠️ Environment Configuration (`.env`)

```env
PORT=5000
JWT_SECRET=super_secret_jwt_key_smart_mall_parking_2026
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=smart_mall_parking
DB_USER=postgres
DB_PASSWORD=postgres
```

---

## 📡 API Endpoints Reference

### 🔐 Authentication APIs
- `POST /api/auth/register` - Create customer account
- `POST /api/auth/login` - Sign in (Customer, Security, Admin)
- `POST /api/auth/logout` - Sign out
- `GET /api/auth/profile` - Get authenticated profile details

### 🚗 Customer APIs
- `GET /api/slots` - Retrieve all parking slots across all floors
- `GET /api/slots/:floor` - Filter slots by floor number
- `POST /api/bookings` - Reserve parking slot (returns booking + QR code)
- `GET /api/bookings/history` - Customer booking history & passes
- `GET /api/profile` - Profile, registered vehicles & notifications
- `POST /api/vehicle` - Add registered vehicle
- `POST /api/qr/generate` - Generate QR data URL

### 🛡️ Security Gate APIs
- `POST /api/security/login` - Security officer login
- `GET /api/security/dashboard` - Active occupied slots & reserved passes
- `POST /api/security/scan` - Read & verify scanned QR code
- `POST /api/security/approve` - Approve gate entry (`RESERVED` → `OCCUPIED` & log entry time)
- `POST /api/security/reject` - Reject entry at gate
- `POST /api/security/exit` - Process exit (`OCCUPIED` → `AVAILABLE` & log exit time)

### ⚙️ Admin Control APIs
- `GET /api/admin/dashboard` - Comprehensive KPI metrics & recent activity feed
- `GET /api/admin/users` - List all users & staff members
- `POST /api/admin/users` - Create Security / Admin staff accounts
- `DELETE /api/admin/users/:id` - Remove staff account
- `GET /api/admin/bookings` - Master audit log of all bookings
- `DELETE /api/admin/booking/:id` - Cancel booking & free slot
- `GET /api/admin/slots` - Manage all parking slots
- `POST /api/admin/slot` - Add new parking slot
- `PUT /api/admin/slot/:id` - Enable/Disable slot or update status
- `GET /api/admin/analytics` - Floor usage ratio & vehicle revenue breakdown

---

## 👤 Quick Demo Credentials

| Role | Email | Password |
|---|---|---|
| **Customer** | `customer@gmail.com` | `customer123` |
| **Security** | `security@mallparking.com` | `security123` |
| **Admin** | `admin@mallparking.com` | `admin123` |

---

## 🧪 Testing

Run the automated integration test suite:
```bash
node test-api.js
```
