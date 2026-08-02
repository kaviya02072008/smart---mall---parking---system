import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { ParkingSlot, Booking, NotificationItem, Vehicle } from '../types';
import { SlotCard } from '../components/SlotCard';
import { BookingModal } from '../components/BookingModal';
import { QRModal } from '../components/QRModal';
import { Car, QrCode, Clock, Bell, Plus, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';

export const CustomerDashboard: React.FC = () => {
  const { token, user } = useAuth();
  const { socket } = useSocket();

  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [selectedFloor, setSelectedFloor] = useState<number>(1);
  const [selectedSlot, setSelectedSlot] = useState<ParkingSlot | null>(null);
  const [activeBookingModal, setActiveBookingModal] = useState<boolean>(false);
  const [activeQRModal, setActiveQRModal] = useState<Booking | null>(null);

  const [history, setHistory] = useState<Booking[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  const [newVehicleNumber, setNewVehicleNumber] = useState('');
  const [newVehicleType, setNewVehicleType] = useState<'CAR' | 'BIKE' | 'SUV' | 'EV'>('CAR');

  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'SLOTS' | 'HISTORY' | 'PROFILE'>('SLOTS');

  const fetchSlots = async () => {
    try {
      const response = await axios.get('/api/slots');
      if (response.data.success) {
        setSlots(response.data.slots);
      }
    } catch (err) {
      console.error('Error fetching slots:', err);
    }
  };

  const fetchCustomerData = async () => {
    if (!token) return;
    try {
      const [histRes, profRes] = await Promise.all([
        axios.get('/api/history', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/profile', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (histRes.data.success) {
        setHistory(histRes.data.history);
      }

      if (profRes.data.success) {
        setVehicles(profRes.data.vehicles || []);
        setNotifications(profRes.data.notifications || []);
      }
    } catch (err) {
      console.error('Error fetching customer data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
    fetchCustomerData();
  }, [token]);

  // Real-time socket listeners
  useEffect(() => {
    if (!socket) return;

    const handleSlotUpdated = (data: { slot_id: number; status: any }) => {
      setSlots(prev => prev.map(s => s.id === data.slot_id ? { ...s, status: data.status } : s));
      fetchCustomerData();
    };

    socket.on('slot_updated', handleSlotUpdated);

    return () => {
      socket.off('slot_updated', handleSlotUpdated);
    };
  }, [socket]);

  const handleSlotClick = (slot: ParkingSlot) => {
    if (slot.status !== 'AVAILABLE') return;
    setSelectedSlot(slot);
    setActiveBookingModal(true);
  };

  const handleBookingSuccess = (newBooking: Booking) => {
    setActiveBookingModal(false);
    setActiveQRModal(newBooking);
    fetchSlots();
    fetchCustomerData();
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newVehicleNumber.trim()) return;

    try {
      const response = await axios.post(
        '/api/vehicle',
        { vehicle_number: newVehicleNumber.trim().toUpperCase(), vehicle_type: newVehicleType },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setVehicles(prev => [...prev, response.data.vehicle]);
        setNewVehicleNumber('');
      }
    } catch (err) {
      console.error('Failed to add vehicle:', err);
    }
  };

  const filteredSlots = slots.filter(s => s.floor === selectedFloor);
  const availableCount = filteredSlots.filter(s => s.status === 'AVAILABLE').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner / Welcome Card */}
      <div className="relative p-6 sm:p-8 rounded-3xl glass-panel border border-slate-700 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <span className="text-xs font-bold text-brand-400 uppercase tracking-widest px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20">
              Customer Portal
            </span>
            <h1 className="text-3xl font-extrabold text-white mt-2 tracking-tight">
              Welcome back, <span className="text-brand-400">{user?.name}</span>!
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1 max-w-xl">
              Reserve your smart parking slot in real-time, view digital QR entry passes, and manage your registered vehicles.
            </p>
          </div>

          {/* Tab Navigation */}
          <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs font-semibold">
            <button
              onClick={() => setActiveTab('SLOTS')}
              className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
                activeTab === 'SLOTS'
                  ? 'bg-brand-500 text-white font-bold shadow-lg shadow-brand-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Car className="w-4 h-4" />
              <span>Book Slot</span>
            </button>
            <button
              onClick={() => setActiveTab('HISTORY')}
              className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
                activeTab === 'HISTORY'
                  ? 'bg-brand-500 text-white font-bold shadow-lg shadow-brand-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>My Passes ({history.length})</span>
            </button>
            <button
              onClick={() => setActiveTab('PROFILE')}
              className={`px-4 py-2.5 rounded-xl flex items-center gap-2 transition-all ${
                activeTab === 'PROFILE'
                  ? 'bg-brand-500 text-white font-bold shadow-lg shadow-brand-500/20'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span>Profile ({notifications.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Tab Content */}
      {activeTab === 'SLOTS' && (
        <div className="space-y-6">
          {/* Floor Bar & Slot Status Stats */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl glass-card">
            {/* Floor Switcher */}
            <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Floor:</span>
              {[1, 2, 3, 4].map(floorNum => (
                <button
                  key={floorNum}
                  onClick={() => setSelectedFloor(floorNum)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    selectedFloor === floorNum
                      ? 'bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-md shadow-brand-500/20 scale-105'
                      : 'bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  Floor {floorNum}
                </button>
              ))}
            </div>

            {/* Quick Status Legend */}
            <div className="flex items-center gap-4 text-xs font-medium text-slate-300">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
                <span>Available ({availableCount})</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50"></span>
                <span>Reserved</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span>
                <span>Occupied</span>
              </div>
            </div>
          </div>

          {/* Slot Map Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {filteredSlots.map(slot => (
              <SlotCard
                key={slot.id}
                slot={slot}
                onSelectSlot={handleSlotClick}
              />
            ))}
          </div>
        </div>
      )}

      {/* History & Active Passes Tab */}
      {activeTab === 'HISTORY' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <QrCode className="w-5 h-5 text-brand-400" />
              <span>Your Booking Passes & History</span>
            </h2>
            <button onClick={fetchCustomerData} className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white">
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {history.length === 0 ? (
            <div className="text-center py-12 text-slate-400 space-y-2">
              <AlertCircle className="w-8 h-8 mx-auto text-slate-600" />
              <p className="text-sm font-medium">No bookings yet. Reserve an available parking slot to get started!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {history.map(item => (
                <div key={item.id} className="p-5 rounded-2xl glass-card border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 uppercase font-semibold">Slot {item.slot_number}</span>
                      <h4 className="text-lg font-bold text-white">Floor {item.floor}</h4>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase ${
                      item.status === 'RESERVED' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                      item.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                      'bg-slate-700 text-slate-300'
                    }`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="text-xs text-slate-300 space-y-1 font-mono">
                    <p>Vehicle: <span className="text-white font-bold">{item.vehicle_number}</span> ({item.vehicle_type})</p>
                    <p>Duration: {item.duration} Hours (${item.amount})</p>
                    <p className="text-slate-500">Ref: {item.qr_code}</p>
                  </div>

                  <button
                    onClick={() => setActiveQRModal(item)}
                    className="w-full py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-brand-400 font-semibold text-xs flex items-center justify-center gap-2 border border-slate-700 transition-colors"
                  >
                    <QrCode className="w-4 h-4" />
                    <span>View Digital QR Ticket</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile & Notifications Tab */}
      {activeTab === 'PROFILE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Vehicle Manager */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Car className="w-5 h-5 text-brand-400" />
              <span>Registered Vehicles</span>
            </h3>

            <form onSubmit={handleAddVehicle} className="space-y-3">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Vehicle Number (e.g. KA-01-MJ-8821)"
                  value={newVehicleNumber}
                  onChange={(e) => setNewVehicleNumber(e.target.value)}
                  className="flex-1 px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                  required
                />
                <select
                  value={newVehicleType}
                  onChange={(e: any) => setNewVehicleType(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-semibold"
                >
                  <option value="CAR">Car</option>
                  <option value="BIKE">Bike</option>
                  <option value="SUV">SUV</option>
                  <option value="EV">EV</option>
                </select>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-bold flex items-center gap-1"
                >
                  <Plus className="w-4 h-4" /> Add
                </button>
              </div>
            </form>

            <div className="space-y-2">
              {vehicles.map(v => (
                <div key={v.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex justify-between items-center text-xs">
                  <span className="font-mono font-bold text-white uppercase">{v.vehicle_number}</span>
                  <span className="px-2 py-0.5 rounded bg-brand-500/10 text-brand-400 border border-brand-500/20 font-semibold">{v.vehicle_type}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Notifications Panel */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-6">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Bell className="w-5 h-5 text-amber-400" />
              <span>Recent System Notifications</span>
            </h3>

            <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
              {notifications.length === 0 ? (
                <p className="text-xs text-slate-500">No notifications yet.</p>
              ) : (
                notifications.map(n => (
                  <div key={n.id} className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                    <p className="text-slate-200">{n.message}</p>
                    <span className="text-[10px] text-slate-500 block">
                      {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Dialog Modal */}
      {activeBookingModal && (
        <BookingModal
          slot={selectedSlot}
          onClose={() => setActiveBookingModal(false)}
          onSuccess={handleBookingSuccess}
        />
      )}

      {/* QR Pass Preview Modal */}
      {activeQRModal && (
        <QRModal
          booking={activeQRModal}
          onClose={() => setActiveQRModal(null)}
        />
      )}
    </div>
  );
};
