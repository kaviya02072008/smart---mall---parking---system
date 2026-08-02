import React, { useState } from 'react';
import { ParkingSlot, VehicleType, Booking } from '../types';
import { X, Car, Bike, Zap, Clock, ShieldCheck, DollarSign } from 'lucide-react';
import confetti from 'canvas-confetti';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

interface BookingModalProps {
  slot: ParkingSlot | null;
  onClose: () => void;
  onSuccess: (booking: Booking) => void;
}

export const BookingModal: React.FC<BookingModalProps> = ({ slot, onClose, onSuccess }) => {
  const { token } = useAuth();
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleType, setVehicleType] = useState<VehicleType>('CAR');
  const [duration, setDuration] = useState<number>(2);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!slot) return null;

  const rates: Record<VehicleType, number> = {
    BIKE: 20,
    CAR: 50,
    EV: 40,
    SUV: 70
  };

  const currentRate = rates[vehicleType];
  const totalPrice = currentRate * duration;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) {
      setError('Please enter your vehicle license plate number.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(
        '/api/book',
        {
          slot_id: slot.id,
          vehicle_number: vehicleNumber.trim().toUpperCase(),
          vehicle_type: vehicleType,
          duration
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        // Trigger celebratory confetti effect
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });

        onSuccess(response.data.booking);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to complete booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl overflow-hidden">
        {/* Decorative Background Glow */}
        <div className="absolute -top-24 -right-24 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <span className="text-xs font-semibold text-brand-400 uppercase tracking-wider">Confirm Reservation</span>
            <h3 className="text-xl font-bold text-white flex items-center gap-2 mt-0.5">
              Book Slot <span className="text-brand-400">{slot.slot_number}</span> (Floor {slot.floor})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Vehicle Type Picker */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Vehicle Type
            </label>
            <div className="grid grid-cols-4 gap-2">
              {[
                { type: 'CAR', label: 'Car', icon: <Car className="w-4 h-4" /> },
                { type: 'BIKE', label: 'Bike', icon: <Bike className="w-4 h-4" /> },
                { type: 'SUV', label: 'SUV', icon: <Car className="w-4 h-4 text-purple-400" /> },
                { type: 'EV', label: 'EV', icon: <Zap className="w-4 h-4 text-emerald-400" /> },
              ].map(item => (
                <button
                  key={item.type}
                  type="button"
                  onClick={() => setVehicleType(item.type as VehicleType)}
                  className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                    vehicleType === item.type
                      ? 'bg-brand-500/20 border-brand-400 text-white font-bold shadow-lg shadow-brand-500/20'
                      : 'bg-slate-800/60 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                >
                  {item.icon}
                  <span className="text-xs">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Vehicle License Plate */}
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
              Vehicle License Plate Number
            </label>
            <input
              type="text"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              placeholder="e.g. KA-01-MJ-8821"
              required
              className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 uppercase tracking-wider font-mono"
            />
          </div>

          {/* Parking Duration */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-400" /> Duration (Hours)
              </label>
              <span className="text-sm font-bold text-brand-400 bg-brand-500/10 px-2.5 py-0.5 rounded-md border border-brand-500/20">
                {duration} {duration === 1 ? 'Hour' : 'Hours'}
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="12"
              value={duration}
              onChange={(e) => setDuration(parseInt(e.target.value, 10))}
              className="w-full h-2 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-brand-500"
            />
            <div className="flex justify-between text-[11px] text-slate-500 mt-1">
              <span>1 Hour</span>
              <span>6 Hours</span>
              <span>12 Hours</span>
            </div>
          </div>

          {/* Price Calculation Summary Card */}
          <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800 flex justify-between items-center">
            <div>
              <span className="text-xs text-slate-400 font-medium">Automatic Price Calculation</span>
              <p className="text-xs text-slate-500">Rate: ${currentRate}/hr × {duration} hrs</p>
            </div>
            <div className="text-right">
              <span className="text-xs text-slate-400">Total Payable</span>
              <div className="text-2xl font-extrabold text-emerald-400 flex items-center justify-end">
                <DollarSign className="w-5 h-5 -mr-1" />
                {totalPrice.toFixed(2)}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-3 px-4 rounded-xl border border-slate-700 bg-slate-800 text-slate-300 font-semibold hover:bg-slate-700 transition-colors text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="w-1/2 py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold shadow-lg shadow-brand-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] text-sm flex items-center justify-center gap-2"
            >
              {loading ? (
                <span>Processing...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Confirm & Generate QR</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
