export type Role = 'CUSTOMER' | 'SECURITY' | 'ADMIN';
export type VehicleType = 'CAR' | 'BIKE' | 'SUV' | 'EV';
export type SlotStatus = 'AVAILABLE' | 'RESERVED' | 'OCCUPIED' | 'DISABLED';
export type BookingStatus = 'RESERVED' | 'ACTIVE' | 'COMPLETED' | 'CANCELLED';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
  created_at?: string;
}

export interface Vehicle {
  id: number;
  user_id: number;
  vehicle_number: string;
  vehicle_type: VehicleType;
  created_at?: string;
}

export interface ParkingSlot {
  id: number;
  floor: number;
  slot_number: string;
  status: SlotStatus;
}

export interface Booking {
  id: number;
  user_id: number;
  slot_id: number;
  vehicle_id?: number;
  duration: number;
  amount: number;
  qr_code: string;
  booking_time: string;
  status: BookingStatus;
  slot_number?: string;
  floor?: number;
  vehicle_number?: string;
  vehicle_type?: VehicleType;
  customer_name?: string;
  customer_email?: string;
  qr_image?: string;
}

export interface NotificationItem {
  id: number;
  user_id: number;
  message: string;
  created_at: string;
}

export interface AdminStats {
  total_slots: number;
  available_slots: number;
  reserved_slots: number;
  occupied_slots: number;
  disabled_slots: number;
  todays_bookings: number;
  todays_revenue: number;
  total_revenue: number;
}
