-- Seed Data for Smart Mall Vehicle Parking Management System

-- Seed Users (Passwords: admin123, security123, customer123, customer456)
-- Bcrypt hash for admin123: $2b$10$w8T0J3jXJdJ4x...
INSERT INTO users (id, name, email, password, role) VALUES
(1, 'System Admin', 'admin@mallparking.com', '$2b$10$1Y8gC8W1FvVf.f1h0xH6s.T.rK9U8qGv1wXz7rL2pQ1v2W3x4Y5z6', 'ADMIN'),
(2, 'Officer John (Gate 1)', 'security@mallparking.com', '$2b$10$1Y8gC8W1FvVf.f1h0xH6s.T.rK9U8qGv1wXz7rL2pQ1v2W3x4Y5z6', 'SECURITY'),
(3, 'Alex Johnson', 'customer@gmail.com', '$2b$10$1Y8gC8W1FvVf.f1h0xH6s.T.rK9U8qGv1wXz7rL2pQ1v2W3x4Y5z6', 'CUSTOMER'),
(4, 'Sarah Connor', 'sarah@gmail.com', '$2b$10$1Y8gC8W1FvVf.f1h0xH6s.T.rK9U8qGv1wXz7rL2pQ1v2W3x4Y5z6', 'CUSTOMER')
ON CONFLICT (id) DO NOTHING;

SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

-- Seed Vehicles
INSERT INTO vehicles (id, user_id, vehicle_number, vehicle_type) VALUES
(1, 3, 'KA-01-MJ-8821', 'CAR'),
(2, 3, 'KA-05-EV-1002', 'EV'),
(3, 4, 'MH-12-AB-3344', 'SUV')
ON CONFLICT (id) DO NOTHING;

SELECT setval('vehicles_id_seq', (SELECT MAX(id) FROM vehicles));

-- Seed Parking Slots across 4 Floors
-- Floor 1: Slots P1-A1 to P1-A8, P1-B1 to P1-B8
-- Floor 2: Slots P2-A1 to P2-A8, P2-B1 to P2-B8
-- Floor 3: Slots P3-A1 to P3-A8, P3-B1 to P3-B8
-- Floor 4: Slots P4-A1 to P4-A8, P4-B1 to P4-B8

INSERT INTO parking_slots (floor, slot_number, status) VALUES
-- Floor 1
(1, 'P1-A1', 'AVAILABLE'),
(1, 'P1-A2', 'RESERVED'),
(1, 'P1-A3', 'OCCUPIED'),
(1, 'P1-A4', 'AVAILABLE'),
(1, 'P1-A5', 'DISABLED'),
(1, 'P1-A6', 'AVAILABLE'),
(1, 'P1-A7', 'AVAILABLE'),
(1, 'P1-A8', 'AVAILABLE'),
(1, 'P1-B1', 'AVAILABLE'),
(1, 'P1-B2', 'AVAILABLE'),
(1, 'P1-B3', 'OCCUPIED'),
(1, 'P1-B4', 'AVAILABLE'),
-- Floor 2
(2, 'P2-A1', 'AVAILABLE'),
(2, 'P2-A2', 'AVAILABLE'),
(2, 'P2-A3', 'AVAILABLE'),
(2, 'P2-A4', 'AVAILABLE'),
(2, 'P2-B1', 'AVAILABLE'),
(2, 'P2-B2', 'DISABLED'),
(2, 'P2-B3', 'AVAILABLE'),
(2, 'P2-B4', 'AVAILABLE'),
-- Floor 3
(3, 'P3-A1', 'AVAILABLE'),
(3, 'P3-A2', 'AVAILABLE'),
(3, 'P3-A3', 'AVAILABLE'),
(3, 'P3-A4', 'AVAILABLE'),
(3, 'P3-B1', 'AVAILABLE'),
(3, 'P3-B2', 'AVAILABLE'),
-- Floor 4
(4, 'P4-A1', 'AVAILABLE'),
(4, 'P4-A2', 'AVAILABLE'),
(4, 'P4-A3', 'AVAILABLE'),
(4, 'P4-A4', 'AVAILABLE')
ON CONFLICT (slot_number) DO NOTHING;

-- Seed Sample Bookings
INSERT INTO bookings (id, user_id, slot_id, vehicle_id, duration, amount, qr_code, booking_time, status) VALUES
(1, 3, 2, 1, 3, 150.00, 'QR-BOOKING-1001-P1-A2', NOW() - INTERVAL '30 minutes', 'RESERVED'),
(2, 3, 3, 2, 2, 120.00, 'QR-BOOKING-1002-P1-A3', NOW() - INTERVAL '2 hours', 'ACTIVE'),
(3, 4, 11, 3, 4, 240.00, 'QR-BOOKING-1003-P1-B3', NOW() - INTERVAL '1 hour', 'ACTIVE')
ON CONFLICT (id) DO NOTHING;

SELECT setval('bookings_id_seq', (SELECT MAX(id) FROM bookings));

-- Seed Entry Logs for Active Bookings
INSERT INTO entry_logs (booking_id, entry_time) VALUES
(2, NOW() - INTERVAL '1 hour 50 minutes'),
(3, NOW() - INTERVAL '50 minutes')
ON CONFLICT DO NOTHING;

-- Seed Notifications
INSERT INTO notifications (user_id, message) VALUES
(3, 'Your booking for slot P1-A2 was successful! Please scan your QR code at Gate 1.'),
(3, 'Vehicle KA-05-EV-1002 entered parking slot P1-A3.'),
(4, 'Vehicle MH-12-AB-3344 entered parking slot P1-B3.')
ON CONFLICT DO NOTHING;
