import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { Booking, ParkingSlot } from '../types';
import { ShieldCheck, QrCode, CheckCircle2, XCircle, LogOut, Search, Car, Calendar, User, RefreshCw, AlertTriangle, ArrowRightLeft } from 'lucide-react';
import axios from 'axios';

export const SecurityDashboard: React.FC = () => {
  const { token, user } = useAuth();
  const { socket } = useSocket();

  const [qrQuery, setQrQuery] = useState('');
  const [scannedBooking, setScannedBooking] = useState<Booking | null>(null);
  const [loadingScan, setLoadingScan] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  const [occupiedSlots, setOccupiedSlots] = useState<ParkingSlot[]>([]);
  const [reservedBookings, setReservedBookings] = useState<Booking[]>([]);

  const fetchSecurityOverview = async () => {
    if (!token) return;
    try {
      const [slotsRes, bookRes] = await Promise.all([
        axios.get('/api/slots'),
        axios.get('/api/admin/bookings', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (slotsRes.data.success) {
        setOccupiedSlots(slotsRes.data.slots.filter((s: ParkingSlot) => s.status === 'OCCUPIED'));
      }

      if (bookRes.data.success) {
        setReservedBookings(bookRes.data.bookings.filter((b: Booking) => b.status === 'RESERVED'));
      }
    } catch (err) {
      console.error('Error loading security data:', err);
    }
  };

  useEffect(() => {
    fetchSecurityOverview();
  }, [token]);

  useEffect(() => {
    if (!socket) return;
    const handleSlotUpdated = () => {
      fetchSecurityOverview();
    };
    socket.on('slot_updated', handleSlotUpdated);
    return () => {
      socket.off('slot_updated', handleSlotUpdated);
    };
  }, [socket]);

  const handleScan = async (e?: React.FormEvent, customCode?: string) => {
    if (e) e.preventDefault();
    const codeToSearch = customCode || qrQuery;
    if (!codeToSearch.trim()) return;

    setLoadingScan(true);
    setScanError(null);
    setActionSuccessMsg(null);

    try {
      const response = await axios.post(
        '/api/security/scan',
        { qr_code: codeToSearch.trim() },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setScannedBooking(response.data.booking);
      }
    } catch (err: any) {
      setScannedBooking(null);
      setScanError(err.response?.data?.message || 'No booking record found matching this QR code.');
    } finally {
      setLoadingScan(false);
    }
  };

  const handleApproveEntry = async () => {
    if (!scannedBooking) return;
    try {
      const response = await axios.post(
        '/api/security/approve',
        { booking_id: scannedBooking.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setActionSuccessMsg('✅ Vehicle Entry Successful');
        setScannedBooking(prev => prev ? { ...prev, status: 'ACTIVE' } : null);
        fetchSecurityOverview();
      }
    } catch (err: any) {
      setScanError(err.response?.data?.message || 'Failed to approve entry.');
    }
  };

  const handleRejectEntry = async () => {
    if (!scannedBooking) return;
    try {
      const response = await axios.post(
        '/api/security/reject',
        { booking_id: scannedBooking.id, reason: 'Security discrepancy at gate entry' },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setActionSuccessMsg('⚠️ Entry Rejected');
        setScannedBooking(null);
        fetchSecurityOverview();
      }
    } catch (err: any) {
      setScanError('Failed to record entry rejection.');
    }
  };

  const handleVehicleExit = async (bookingId?: number, slotId?: number) => {
    try {
      const response = await axios.post(
        '/api/security/exit',
        { booking_id: bookingId, slot_id: slotId },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setActionSuccessMsg(response.data.message);
        if (scannedBooking && (scannedBooking.id === bookingId || scannedBooking.slot_id === slotId)) {
          setScannedBooking(null);
        }
        fetchSecurityOverview();
      }
    } catch (err) {
      setScanError('Error processing vehicle exit.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Security Header Banner */}
      <div className="relative p-6 sm:p-8 rounded-3xl glass-panel border border-slate-700 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
              Security Gate Terminal
            </span>
            <h1 className="text-3xl font-extrabold text-white mt-2 tracking-tight flex items-center gap-3">
              <ShieldCheck className="w-8 h-8 text-amber-400" />
              Gate Verification & Entry Management
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Scan customer QR codes to verify reservation details, approve entry (Reserved → Occupied), or trigger vehicle exit (Occupied → Available).
            </p>
          </div>

          <button
            onClick={fetchSecurityOverview}
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center gap-2 text-xs font-semibold self-start sm:self-auto border border-slate-700 transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh Feed</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: QR Scanner Terminal & Inspection Card */}
        <div className="lg:col-span-7 space-y-6">
          {/* Scanner Search Box */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <QrCode className="w-5 h-5 text-amber-400" />
              <span>QR Code Verification Terminal</span>
            </h3>

            <form onSubmit={(e) => handleScan(e)} className="flex gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={qrQuery}
                  onChange={(e) => setQrQuery(e.target.value)}
                  placeholder="Scan or enter QR Code string (e.g., QR-BOOKING-1001-P1-A2)"
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900/90 border border-slate-700 text-white font-mono text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="submit"
                disabled={loadingScan}
                className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs shadow-lg shadow-amber-500/20 transition-all flex items-center gap-2"
              >
                {loadingScan ? 'Scanning...' : 'Verify Code'}
              </button>
            </form>

            {/* Quick Demo Simulator Buttons */}
            {reservedBookings.length > 0 && (
              <div className="pt-2">
                <span className="text-[11px] font-semibold text-slate-400 block mb-2">
                  Quick Gate Simulator (Click reserved booking QR to scan):
                </span>
                <div className="flex flex-wrap gap-2">
                  {reservedBookings.map(b => (
                    <button
                      key={b.id}
                      onClick={() => {
                        setQrQuery(b.qr_code);
                        handleScan(undefined, b.qr_code);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-semibold hover:bg-amber-500/20 transition-colors"
                    >
                      Scan Slot {b.slot_number}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {scanError && (
              <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{scanError}</span>
              </div>
            )}

            {actionSuccessMsg && (
              <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-sm font-bold flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-400" />
                <span>{actionSuccessMsg}</span>
              </div>
            )}
          </div>

          {/* Detailed Verification Card */}
          {scannedBooking && (
            <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-6 animate-in fade-in duration-300">
              <div className="flex items-center justify-between pb-4 border-b border-slate-800">
                <div>
                  <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">Scanned Pass Details</span>
                  <h3 className="text-2xl font-extrabold text-white">Booking #{scannedBooking.id}</h3>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                  scannedBooking.status === 'RESERVED' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40' :
                  scannedBooking.status === 'ACTIVE' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40' :
                  'bg-slate-700 text-slate-300'
                }`}>
                  Status: {scannedBooking.status}
                </span>
              </div>

              {/* Grid Metadata */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <span className="text-slate-500 uppercase font-semibold flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-brand-400" /> Customer Name
                  </span>
                  <p className="text-sm font-bold text-white">{scannedBooking.customer_name}</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <span className="text-slate-500 uppercase font-semibold flex items-center gap-1.5">
                    <Car className="w-3.5 h-3.5 text-purple-400" /> Vehicle Plate
                  </span>
                  <p className="text-sm font-mono font-bold text-white uppercase">{scannedBooking.vehicle_number} ({scannedBooking.vehicle_type})</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <span className="text-slate-500 uppercase font-semibold flex items-center gap-1.5">
                    <QrCode className="w-3.5 h-3.5 text-amber-400" /> Slot & Floor
                  </span>
                  <p className="text-sm font-bold text-emerald-400">Slot {scannedBooking.slot_number} (Floor {scannedBooking.floor})</p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <span className="text-slate-500 uppercase font-semibold flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> Booking Time
                  </span>
                  <p className="text-sm font-medium text-slate-300">
                    {new Date(scannedBooking.booking_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
              </div>

              {/* Security Action Buttons */}
              <div className="flex gap-4 pt-2">
                <button
                  onClick={handleRejectEntry}
                  className="flex-1 py-3 px-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 font-bold text-xs flex items-center justify-center gap-2 transition-all"
                >
                  <XCircle className="w-4 h-4" /> Reject Entry
                </button>
                <button
                  onClick={handleApproveEntry}
                  disabled={scannedBooking.status === 'ACTIVE'}
                  className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:from-emerald-500 hover:to-emerald-400 text-white font-extrabold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 transition-all"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {scannedBooking.status === 'ACTIVE' ? 'Entry Already Approved' : 'Approve Entry (Set Occupied)'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Active Occupied Vehicles & Exit Gateway */}
        <div className="lg:col-span-5 space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ArrowRightLeft className="w-5 h-5 text-rose-400" />
                <span>Exit Gate Terminal</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold border border-rose-500/30">
                {occupiedSlots.length} Vehicles Parked
              </span>
            </div>

            <p className="text-xs text-slate-400">
              When a vehicle departs from the mall, click exit to immediately release the slot back to <span className="text-emerald-400 font-bold">AVAILABLE (Green)</span>.
            </p>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {occupiedSlots.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  No vehicles currently parked in occupied slots.
                </div>
              ) : (
                occupiedSlots.map(slot => (
                  <div key={slot.id} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-extrabold text-base text-white">{slot.slot_number}</span>
                      <span className="block text-[11px] text-slate-400">Floor {slot.floor} • OCCUPIED</span>
                    </div>

                    <button
                      onClick={() => handleVehicleExit(undefined, slot.id)}
                      className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-rose-300 border border-slate-700 hover:border-rose-500/40 font-bold text-xs flex items-center gap-1.5 transition-all"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Process Exit</span>
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
