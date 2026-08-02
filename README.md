# 🚗 Smart Mall Vehicle Parking Management System

A full-stack, production-ready **Smart Mall Vehicle Parking Management System** built with **React**, **TypeScript**, **Vite**, **Tailwind CSS**, **Node.js**, **Express.js**, **Socket.IO**, and **PostgreSQL**.

---

## 🌟 Key Features

### 1. 🟢🟡🔴 Real-Time Slot Synchronization (Socket.IO)
- **Green (Available)**: Free slot ready for booking.
- **Yellow (Reserved)**: Immediately turns yellow after customer books slot. Awaits security QR scan.
- **Red (Occupied)**: Instantly turns red across all customer, security, and admin screens when security approves entry.
- **Grey (Disabled)**: Slot set under maintenance by Admin.

### 2. 🔐 Multi-Role Authentication & Access Control
- **CUSTOMER**: View live slot map across floors 1-4, book slot, input vehicle details, calculate price dynamically, generate digital QR tickets, view notifications & booking history.
- **SECURITY**: Real-time QR Code verification scanner, inspect customer metadata & vehicle plate, Approve Entry (`Reserved` → `Occupied`), Reject Entry, and process Vehicle Exit (`Occupied` → `Available`).
- **ADMIN**: Executive KPI cards (Total Slots, Occupied, Available, Revenue), Slot Manager (Add slots, toggle maintenance mode), User Management (CRUD for Security Staff), Master Booking Auditor, and Visual Analytics.

### 3. 🎫 QR Code Verification & Gate Control
- Generates scannable QR passes upon reservation.
- Security scanner validates booking ID and displays customer & vehicle details.
- Single-click **Approve Entry** logs entry timestamp and emits live WebSockets update.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, React Router DOM, Axios, React Hook Form, Socket.IO Client, Canvas Confetti.
- **Backend**: Node.js, Express.js, PostgreSQL (`pg`), JWT Authentication, bcryptjs, Socket.IO, QR Code Generator, Multer, dotenv.
- **Database**: PostgreSQL (with built-in seamless fallback memory engine for instant zero-config startup).

---

## 🚀 Quick Setup & Execution

### 1. Backend Server
```bash
cd backend
npm install
npm run dev
```
Runs on `http://localhost:5000`.

### 2. Frontend Client
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:3000`.

---

## 🔑 Demo Login Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Customer** | `customer@gmail.com` | `customer123` |
| **Security Staff** | `security@mallparking.com` | `security123` |
| **System Admin** | `admin@mallparking.com` | `admin123` |

---

## 📁 Repository Structure

```
smart-mall-parking/
├── backend/            # Express.js REST API & Socket.IO server
│   ├── middleware/     # JWT Auth & Role Authorization
│   ├── routes/         # Auth, Customer, Security, Admin routes
│   ├── db.js           # PostgreSQL & Fallback Store Controller
│   └── server.js       # Entrypoint server initialization
├── database/           # SQL Database Scripts
│   ├── schema.sql      # PostgreSQL DDL Table Definitions
│   └── seeds.sql       # Seed data for users, slots, bookings
├── docs/               # System Documentation
│   ├── API_DOCUMENTATION.md
│   └── INSTALLATION.md
├── frontend/           # React + TypeScript + Vite Client Application
│   ├── src/
│   │   ├── components/ # SlotCard, BookingModal, QRModal, Navbar, Footer
│   │   ├── context/    # AuthContext & SocketContext
│   │   ├── pages/      # Customer, Security, Admin, Login, Register Pages
│   │   ├── types/      # TypeScript interfaces
│   │   └── App.tsx     # App Router & Protected Routes
└── README.md
```
