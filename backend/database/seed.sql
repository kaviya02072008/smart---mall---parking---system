-- Smart Mall Vehicle Parking Management System Seed Script

-- 1. Seed Users
INSERT INTO users (id, name, email, password, role) VALUES
(1, 'System Admin', 'admin@mallparking.com', '$2a$10$c1ZymAxbsaPc0tLBUcJCo.2PT9qLCHIhrUpHcYTDP2AL1Feb4eRw6', 'ADMIN'),
(2, 'Officer John (Gate 1)', 'security@mallparking.com', '$2a$10$TDqdTSKtJSGItxM1gMuEvuLlm5rx.drrrmBhFqAU18mUcgrc5d1EK', 'SECURITY'),
(3, 'Alex Johnson', 'customer@gmail.com', '$2a$10$yb85c.yQNi2Ws2yDCRW0EObxOkqeMKttFriPtjvoIR2MuqUln9RSC', 'CUSTOMER'),
(4, 'Sarah Connor', 'sarah@gmail.com', '$2a$10$yb85c.yQNi2Ws2yDCRW0EObxOkqeMKttFriPtjvoIR2MuqUln9RSC', 'CUSTOMER')
ON CONFLICT (id) DO NOTHING;

-- 2. Seed Vehicles
INSERT INTO vehicles (id, user_id, vehicle_number, vehicle_type) VALUES
(1, 3, 'KA-01-MJ-8821', 'CAR'),
(2, 3, 'KA-05-EV-1002', 'EV'),
(3, 4, 'MH-12-AB-3344', 'SUV')
ON CONFLICT (id) DO NOTHING;

-- 3. Seed Parking Slots (Floors 1-4)
INSERT INTO parking_slots (id, floor, slot_number, status) VALUES
-- Floor 1
(1, 1, 'P1-A1', 'AVAILABLE'),
(2, 1, 'P1-A2', 'RESERVED'),
(3, 1, 'P1-A3', 'OCCUPIED'),
(4, 1, 'P1-A4', 'AVAILABLE'),
(5, 1, 'P1-A5', 'DISABLED'),
(6, 1, 'P1-A6', 'AVAILABLE'),
(7, 1, 'P1-A7', 'AVAILABLE'),
(8, 1, 'P1-A8', 'AVAILABLE'),
(9, 1, 'P1-B1', 'AVAILABLE'),
(10, 1, 'P1-B2', 'AVAILABLE'),
(11, 1, 'P1-B3', 'OCCUPIED'),
(12, 1, 'P1-B4', 'AVAILABLE'),
-- Floor 2
(13, 2, 'P2-A1', 'AVAILABLE'),
(14, 2, 'P2-A2', 'AVAILABLE'),
(15, 2, 'P2-A3', 'AVAILABLE'),
(16, 2, 'P2-A4', 'AVAILABLE'),
(17, 2, 'P2-B1', 'AVAILABLE'),
(18, 2, 'P2-B2', 'DISABLED'),
(19, 2, 'P2-B3', 'AVAILABLE'),
(20, 2, 'P2-B4', 'AVAILABLE'),
-- Floor 3
(21, 3, 'P3-A1', 'AVAILABLE'),
(22, 3, 'P3-A2', 'AVAILABLE'),
(23, 3, 'P3-A3', 'AVAILABLE'),
(24, 3, 'P3-A4', 'AVAILABLE'),
(25, 3, 'P3-B1', 'AVAILABLE'),
(26, 3, 'P3-B2', 'AVAILABLE'),
-- Floor 4
(27, 4, 'P4-A1', 'AVAILABLE'),
(28, 4, 'P4-A2', 'AVAILABLE'),
(29, 4, 'P4-A3', 'AVAILABLE'),
(30, 4, 'P4-A4', 'AVAILABLE')
ON CONFLICT (id) DO NOTHING;

-- 4. Seed Initial Bookings
INSERT INTO bookings (id, user_id, slot_id, vehicle_id, duration, amount, qr_code, status) VALUES
(1, 3, 2, 1, 3, 150.00, 'QR-BOOKING-1001-P1-A2', 'RESERVED'),
(2, 3, 3, 2, 2, 120.00, 'QR-BOOKING-1002-P1-A3', 'ACTIVE'),
(3, 4, 11, 3, 4, 240.00, 'QR-BOOKING-1003-P1-B3', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

-- 5. Seed Entry Logs
INSERT INTO entry_logs (id, booking_id, entry_time) VALUES
(1, 2, NOW() - INTERVAL '2 hours'),
(2, 3, NOW() - INTERVAL '1 hour')
ON CONFLICT (id) DO NOTHING;

-- 6. Seed Notifications
INSERT INTO notifications (id, user_id, message) VALUES
(1, 3, 'Your booking for slot P1-A2 was successful! Please scan your QR code at Gate 1.'),
(2, 3, 'Vehicle KA-05-EV-1002 entered parking slot P1-A3.'),
(3, 4, 'Vehicle MH-12-AB-3344 entered parking slot P1-B3.')
ON CONFLICT (id) DO NOTHING;

-- Reset table sequences so new inserts don't collide with seeded IDs
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));
SELECT setval('vehicles_id_seq', (SELECT MAX(id) FROM vehicles));
SELECT setval('parking_slots_id_seq', (SELECT MAX(id) FROM parking_slots));
SELECT setval('bookings_id_seq', (SELECT MAX(id) FROM bookings));
SELECT setval('entry_logs_id_seq', (SELECT MAX(id) FROM entry_logs));
SELECT setval('notifications_id_seq', (SELECT MAX(id) FROM notifications));
