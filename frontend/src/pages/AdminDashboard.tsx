import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { AdminStats, ParkingSlot, User, Booking } from '../types';
import { LayoutDashboard, Car, DollarSign, Users, Shield, Plus, Trash2, RefreshCw, BarChart3, TrendingUp, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import axios from 'axios';

export const AdminDashboard: React.FC = () => {
  const { token } = useAuth();
  const { socket } = useSocket();

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [slots, setSlots] = useState<ParkingSlot[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [recentActivity, setRecentActivity] = useState<any>(null);

  const [loading, setLoading] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'SLOTS' | 'USERS' | 'BOOKINGS' | 'ANALYTICS'>('OVERVIEW');

  // Form states for new slot and user creation
  const [newFloor, setNewFloor] = useState<number>(1);
  const [newSlotNumber, setNewSlotNumber] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState<'SECURITY' | 'ADMIN'>('SECURITY');

  const fetchAdminData = async () => {
    if (!token) return;
    try {
      const [dashRes, slotsRes, usersRes, bookRes, analRes] = await Promise.all([
        axios.get('/api/admin/dashboard', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/admin/slots', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/admin/bookings', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/api/admin/analytics', { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (dashRes.data.success) {
        setStats(dashRes.data.stats);
        setRecentActivity(dashRes.data.recent_activity);
      }
      if (slotsRes.data.success) setSlots(slotsRes.data.slots);
      if (usersRes.data.success) setUsers(usersRes.data.users);
      if (bookRes.data.success) setBookings(bookRes.data.bookings);
      if (analRes.data.success) setAnalytics(analRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [token]);

  useEffect(() => {
    if (!socket) return;
    const handleUpdate = () => {
      fetchAdminData();
    };
    socket.on('slot_updated', handleUpdate);
    socket.on('booking_created', handleUpdate);
    socket.on('entry_approved', handleUpdate);
    socket.on('vehicle_exited', handleUpdate);

    return () => {
      socket.off('slot_updated', handleUpdate);
      socket.off('booking_created', handleUpdate);
      socket.off('entry_approved', handleUpdate);
      socket.off('vehicle_exited', handleUpdate);
    };
  }, [socket]);

  const handleToggleSlotStatus = async (slotId: number, currentStatus: string) => {
    const newStatus = currentStatus === 'DISABLED' ? 'AVAILABLE' : 'DISABLED';
    try {
      await axios.put(
        `/api/admin/slot/${slotId}`,
        { status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchAdminData();
    } catch (err) {
      console.error('Error updating slot status:', err);
    }
  };

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlotNumber.trim()) return;

    try {
      await axios.post(
        '/api/admin/slot',
        { floor: newFloor, slot_number: newSlotNumber.trim().toUpperCase(), status: 'AVAILABLE' },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewSlotNumber('');
      fetchAdminData();
    } catch (err) {
      console.error('Error adding slot:', err);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail || !newUserPassword) return;

    try {
      await axios.post(
        '/api/admin/users',
        { name: newUserName, email: newUserEmail, password: newUserPassword, role: newUserRole },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewUserName('');
      setNewUserEmail('');
      setNewUserPassword('');
      fetchAdminData();
    } catch (err) {
      console.error('Error adding staff user:', err);
    }
  };

  const handleDeleteUser = async (userId: number) => {
    if (!window.confirm('Are you sure you want to delete this staff member?')) return;
    try {
      await axios.delete(`/api/admin/users/${userId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchAdminData();
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleDeleteBooking = async (bookingId: number) => {
    if (!window.confirm('Cancel this booking and free the slot?')) return;
    try {
      await axios.delete(`/api/admin/booking/${bookingId}`, { headers: { Authorization: `Bearer ${token}` } });
      fetchAdminData();
    } catch (err) {
      console.error('Error cancelling booking:', err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="relative p-6 sm:p-8 rounded-3xl glass-panel border border-slate-700 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <span className="text-xs font-bold text-purple-400 uppercase tracking-widest px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20">
              System Operations & Analytics
            </span>
            <h1 className="text-3xl font-extrabold text-white mt-2 tracking-tight flex items-center gap-3">
              <LayoutDashboard className="w-8 h-8 text-purple-400" />
              Smart Mall Admin Control Center
            </h1>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Real-time monitoring, parking slot management, staff administration, and revenue analytics.
            </p>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs font-semibold overflow-x-auto">
            {[
              { id: 'OVERVIEW', label: 'Overview' },
              { id: 'SLOTS', label: 'Slot Manager' },
              { id: 'USERS', label: 'Staff & Users' },
              { id: 'BOOKINGS', label: 'Bookings Log' },
              { id: 'ANALYTICS', label: 'Analytics' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-purple-600 text-white font-bold shadow-lg shadow-purple-500/20'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Cards (Always visible or in Overview) */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="p-4 rounded-2xl glass-card border border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Total Slots</span>
            <p className="text-2xl font-extrabold text-white">{stats.total_slots}</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-emerald-500/20 bg-emerald-500/5 space-y-1">
            <span className="text-[11px] font-semibold text-emerald-400 uppercase">Available</span>
            <p className="text-2xl font-extrabold text-emerald-400">{stats.available_slots}</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-amber-500/20 bg-amber-500/5 space-y-1">
            <span className="text-[11px] font-semibold text-amber-400 uppercase">Reserved</span>
            <p className="text-2xl font-extrabold text-amber-400">{stats.reserved_slots}</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-rose-500/20 bg-rose-500/5 space-y-1">
            <span className="text-[11px] font-semibold text-rose-400 uppercase">Occupied</span>
            <p className="text-2xl font-extrabold text-rose-400">{stats.occupied_slots}</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-slate-800 space-y-1">
            <span className="text-[11px] font-semibold text-slate-400 uppercase">Bookings</span>
            <p className="text-2xl font-extrabold text-brand-400">{stats.todays_bookings}</p>
          </div>
          <div className="p-4 rounded-2xl glass-card border border-purple-500/20 bg-purple-500/5 space-y-1">
            <span className="text-[11px] font-semibold text-purple-300 uppercase">Total Revenue</span>
            <p className="text-2xl font-extrabold text-purple-300">${stats.total_revenue.toFixed(2)}</p>
          </div>
        </div>
      )}

      {/* OVERVIEW TAB */}
      {activeTab === 'OVERVIEW' && recentActivity && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Recent Bookings */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Clock className="w-4 h-4 text-brand-400" />
              <span>Recent Reservations</span>
            </h3>
            <div className="space-y-2">
              {recentActivity.bookings.map((b: any) => (
                <div key={b.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-white">Slot {b.slot_number}</span>
                    <span className="text-emerald-400 font-bold">${b.amount}</span>
                  </div>
                  <p className="text-slate-400">{b.customer_name} ({b.vehicle_number || 'N/A'})</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Entry Logs */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span>Recent Gate Entries</span>
            </h3>
            <div className="space-y-2">
              {recentActivity.entries.map((el: any) => (
                <div key={el.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="font-bold text-emerald-400">Entry Approved</span>
                    <span className="text-slate-500 font-mono text-[10px]">
                      {new Date(el.entry_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-slate-300">Slot {el.slot_number} • {el.customer_name}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Exits */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-purple-400" />
              <span>Recent Exits</span>
            </h3>
            <div className="space-y-2">
              {recentActivity.exits.length === 0 ? (
                <p className="text-xs text-slate-500">No vehicle exits recorded yet today.</p>
              ) : (
                recentActivity.exits.map((xl: any) => (
                  <div key={xl.id} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="font-bold text-rose-400">Vehicle Exited</span>
                      <span className="text-slate-500 font-mono text-[10px]">
                        {new Date(xl.exit_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-slate-300">Slot {xl.slot_number} • {xl.customer_name}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* SLOT MANAGER TAB */}
      {activeTab === 'SLOTS' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Car className="w-5 h-5 text-purple-400" />
              <span>Manage Parking Slots</span>
            </h2>

            {/* Add Slot Form */}
            <form onSubmit={handleAddSlot} className="flex gap-2">
              <select
                value={newFloor}
                onChange={(e) => setNewFloor(parseInt(e.target.value, 10))}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs font-semibold"
              >
                <option value={1}>Floor 1</option>
                <option value={2}>Floor 2</option>
                <option value={3}>Floor 3</option>
                <option value={4}>Floor 4</option>
              </select>
              <input
                type="text"
                placeholder="Slot # (e.g. P1-C1)"
                value={newSlotNumber}
                onChange={(e) => setNewSlotNumber(e.target.value)}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs font-mono"
                required
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-1">
                <Plus className="w-4 h-4" /> Add Slot
              </button>
            </form>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {slots.map(s => (
              <div key={s.id} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col justify-between h-32 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-slate-500 font-semibold">Floor {s.floor}</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    s.status === 'AVAILABLE' ? 'bg-emerald-500/20 text-emerald-300' :
                    s.status === 'RESERVED' ? 'bg-amber-500/20 text-amber-300' :
                    s.status === 'OCCUPIED' ? 'bg-rose-500/20 text-rose-300' : 'bg-slate-700 text-slate-400'
                  }`}>
                    {s.status}
                  </span>
                </div>
                <div className="text-xl font-extrabold text-white">{s.slot_number}</div>
                <button
                  onClick={() => handleToggleSlotStatus(s.id, s.status)}
                  className={`py-1 px-2 rounded-lg text-[10px] font-bold border transition-colors ${
                    s.status === 'DISABLED'
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                      : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                  }`}
                >
                  {s.status === 'DISABLED' ? 'Enable Slot' : 'Disable Slot'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS & SECURITY STAFF TAB */}
      {activeTab === 'USERS' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-400" />
              <span>User & Security Staff Directory</span>
            </h2>
          </div>

          {/* Add Staff Form */}
          <form onSubmit={handleAddUser} className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 grid grid-cols-1 sm:grid-cols-5 gap-3">
            <input
              type="text"
              placeholder="Staff Name"
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
              required
            />
            <input
              type="email"
              placeholder="Email"
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={newUserPassword}
              onChange={(e) => setNewUserPassword(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-white text-xs"
              required
            />
            <select
              value={newUserRole}
              onChange={(e: any) => setNewUserRole(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-300 text-xs font-bold"
            >
              <option value="SECURITY">SECURITY</option>
              <option value="ADMIN">ADMIN</option>
            </select>
            <button type="submit" className="py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1">
              <Plus className="w-4 h-4" /> Add Staff
            </button>
          </form>

          {/* Directory Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Role</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {users.map(u => (
                  <tr key={u.id} className="hover:bg-slate-900/40">
                    <td className="p-3 font-mono font-bold text-slate-500">#{u.id}</td>
                    <td className="p-3 font-bold text-white">{u.name}</td>
                    <td className="p-3 font-mono text-slate-400">{u.email}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        u.role === 'ADMIN' ? 'bg-purple-500/20 text-purple-300' :
                        u.role === 'SECURITY' ? 'bg-amber-500/20 text-amber-300' : 'bg-brand-500/20 text-brand-300'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {u.role !== 'ADMIN' && (
                        <button onClick={() => handleDeleteUser(u.id)} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BOOKINGS AUDIT TAB */}
      {activeTab === 'BOOKINGS' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 space-y-6">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <span>Master Bookings Auditor</span>
          </h2>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/90 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Ref ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Slot & Floor</th>
                  <th className="p-3">Vehicle Plate</th>
                  <th className="p-3">Duration & Cost</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {bookings.map(b => (
                  <tr key={b.id} className="hover:bg-slate-900/40">
                    <td className="p-3 font-mono font-bold text-purple-400">#{b.id}</td>
                    <td className="p-3 font-semibold text-white">{b.customer_name}</td>
                    <td className="p-3">Slot {b.slot_number} (Floor {b.floor})</td>
                    <td className="p-3 font-mono font-bold uppercase">{b.vehicle_number || 'N/A'}</td>
                    <td className="p-3 font-bold text-emerald-400">{b.duration} hrs (${b.amount})</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        b.status === 'RESERVED' ? 'bg-amber-500/20 text-amber-300' :
                        b.status === 'ACTIVE' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'
                      }`}>
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      <button onClick={() => handleDeleteBooking(b.id)} className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ANALYTICS TAB */}
      {activeTab === 'ANALYTICS' && analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Floor-wise Usage Bars */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-purple-400" />
              <span>Floor-wise Occupancy Ratio</span>
            </h3>

            <div className="space-y-4 pt-2">
              {analytics.floor_usage.map((f: any) => {
                const percentage = Math.round((f.occupied_slots / f.total_slots) * 100) || 0;
                return (
                  <div key={f.floor} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-300">Floor {f.floor}</span>
                      <span className="text-purple-400">{f.occupied_slots} / {f.total_slots} Slots ({percentage}%)</span>
                    </div>
                    <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden border border-slate-800">
                      <div
                        className="h-full bg-gradient-to-r from-purple-600 to-brand-400 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Vehicle Type Distribution */}
          <div className="glass-panel p-6 rounded-3xl border border-slate-700 space-y-4">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              <span>Vehicle Type Revenue Stats</span>
            </h3>

            <div className="grid grid-cols-2 gap-3 pt-2">
              {analytics.vehicle_type_stats.map((v: any) => (
                <div key={v.vehicle_type} className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1">
                  <span className="text-xs font-bold text-brand-400 uppercase">{v.vehicle_type}</span>
                  <p className="text-xl font-extrabold text-white">${parseFloat(v.revenue || 0).toFixed(2)}</p>
                  <span className="text-[10px] text-slate-500 block">{v.total_bookings} total bookings</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
