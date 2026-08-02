# Smart Mall Parking System - API Documentation

## Overview
Base API URL: `http://localhost:5000/api`
Websockets Base URL: `ws://localhost:5000`

---

## 1. Authentication APIs

### Register User
- **URL**: `POST /api/register`
- **Headers**: `Content-Type: application/json`
- **Body**:
  ```json
  {
    "name": "Alex Johnson",
    "email": "alex@gmail.com",
    "password": "customer123",
    "role": "CUSTOMER"
  }
  ```
- **Response** (201 Created):
  ```json
  {
    "success": true,
    "message": "Registration successful.",
    "token": "eyJhbGciOi...",
    "user": { "id": 3, "name": "Alex Johnson", "email": "alex@gmail.com", "role": "CUSTOMER" }
  }
  ```

### User Login
- **URL**: `POST /api/login`
- **Body**:
  ```json
  {
    "email": "customer@gmail.com",
    "password": "customer123"
  }
  ```
- **Response** (200 OK):
  ```json
  {
    "success": true,
    "token": "eyJhbGciOi...",
    "user": { "id": 3, "name": "Alex Johnson", "email": "customer@gmail.com", "role": "CUSTOMER" }
  }
  ```

---

## 2. Customer APIs

### Get All Parking Slots
- **URL**: `GET /api/slots`
- **Response**: List of all slots across floors with `AVAILABLE`, `RESERVED`, `OCCUPIED`, `DISABLED` statuses.

### Book Parking Slot
- **URL**: `POST /api/book`
- **Headers**: `Authorization: Bearer <token>`
- **Body**:
  ```json
  {
    "slot_id": 1,
    "vehicle_number": "KA-01-MJ-8821",
    "vehicle_type": "CAR",
    "duration": 3
  }
  ```
- **Response**:
  ```json
  {
    "success": true,
    "message": "Parking slot booked successfully!",
    "booking": {
      "id": 1,
      "slot_number": "P1-A1",
      "floor": 1,
      "amount": 150.00,
      "qr_code": "QR-BOOKING-1722600000000-P1-A1",
      "qr_image": "data:image/png;base64,...",
      "status": "RESERVED"
    }
  }
  ```

### Get Customer History
- **URL**: `GET /api/history`
- **Headers**: `Authorization: Bearer <token>`

### Get Customer Profile
- **URL**: `GET /api/profile`
- **Headers**: `Authorization: Bearer <token>`

---

## 3. Security Staff APIs

### Scan QR Code
- **URL**: `POST /api/security/scan`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "qr_code": "QR-BOOKING-1001-P1-A2" }`
- **Response**: Returns Customer Name, Vehicle Number, Vehicle Type, Slot Number, Floor, Booking Time, Status.

### Approve Entry
- **URL**: `POST /api/security/approve`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "booking_id": 1 }`
- **Effect**: Changes slot status from `RESERVED` (Yellow) → `OCCUPIED` (Red). Records entry timestamp. Emits Socket.IO `slot_updated`.

### Reject Entry
- **URL**: `POST /api/security/reject`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "booking_id": 1, "reason": "Discrepancy in license plate" }`

### Process Vehicle Exit
- **URL**: `POST /api/security/exit`
- **Headers**: `Authorization: Bearer <token>`
- **Body**: `{ "booking_id": 1, "slot_id": 1 }`
- **Effect**: Changes slot status from `OCCUPIED` (Red) → `AVAILABLE` (Green). Records exit timestamp. Emits Socket.IO `slot_updated`.

---

## 4. Admin APIs

### Dashboard Overview
- **URL**: `GET /api/admin/dashboard`

### System Analytics
- **URL**: `GET /api/admin/analytics`

### User Management
- **GET**: `GET /api/admin/users`
- **CREATE STAFF**: `POST /api/admin/users`
- **DELETE USER**: `DELETE /api/admin/users/:id`

### Slot Management
- **GET**: `GET /api/admin/slots`
- **ADD SLOT**: `POST /api/admin/slot`
- **UPDATE SLOT**: `PUT /api/admin/slot/:id`

---

## 5. Socket.IO Events

| Event Name | Direction | Payload | Description |
| :--- | :--- | :--- | :--- |
| `slot_updated` | Server → Client | `{ slot_id, slot_number, floor, status }` | Emitted whenever a slot status changes |
| `booking_created` | Server → Client | `{ booking }` | Emitted when a new reservation is made |
| `entry_approved` | Server → Client | `{ booking_id, slot_number }` | Emitted when security approves vehicle entry |
| `vehicle_exited` | Server → Client | `{ slot_number }` | Emitted when a vehicle exits the parking lot |
