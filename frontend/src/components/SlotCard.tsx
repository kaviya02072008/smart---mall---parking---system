import React from 'react';
import { ParkingSlot } from '../types';
import { Car, Lock, AlertCircle, CheckCircle2, Clock } from 'lucide-react';

interface SlotCardProps {
  slot: ParkingSlot;
  onSelectSlot?: (slot: ParkingSlot) => void;
  isAdmin?: boolean;
}

export const SlotCard: React.FC<SlotCardProps> = ({ slot, onSelectSlot, isAdmin }) => {
  const getStatusStyles = () => {
    switch (slot.status) {
      case 'AVAILABLE':
        return {
          bg: 'bg-emerald-500/10 hover:bg-emerald-500/20 border-emerald-500/30 text-emerald-300 hover:border-emerald-500/60 shadow-emerald-500/10',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          icon: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
          label: 'Available',
          glow: 'group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)]'
        };
      case 'RESERVED':
        return {
          bg: 'bg-amber-500/10 border-amber-500/30 text-amber-300 shadow-amber-500/10',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          icon: <Clock className="w-5 h-5 text-amber-400 animate-spin" style={{ animationDuration: '4s' }} />,
          label: 'Reserved',
          glow: ''
        };
      case 'OCCUPIED':
        return {
          bg: 'bg-rose-500/10 border-rose-500/30 text-rose-300 shadow-rose-500/10',
          badge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
          icon: <Car className="w-5 h-5 text-rose-400" />,
          label: 'Occupied',
          glow: ''
        };
      case 'DISABLED':
        return {
          bg: 'bg-slate-800/50 border-slate-700 text-slate-500 opacity-60',
          badge: 'bg-slate-700 text-slate-400 border-slate-600',
          icon: <Lock className="w-5 h-5 text-slate-500" />,
          label: 'Disabled',
          glow: ''
        };
      default:
        return {
          bg: 'bg-slate-800 border-slate-700 text-slate-300',
          badge: 'bg-slate-700 text-slate-300',
          icon: <AlertCircle className="w-5 h-5" />,
          label: slot.status,
          glow: ''
        };
    }
  };

  const style = getStatusStyles();
  const isClickable = (slot.status === 'AVAILABLE' && onSelectSlot) || isAdmin;

  return (
    <div
      onClick={() => isClickable && onSelectSlot && onSelectSlot(slot)}
      className={`group relative p-4 rounded-2xl border transition-all duration-300 flex flex-col justify-between h-36 ${style.bg} ${style.glow} ${
        isClickable ? 'cursor-pointer transform hover:-translate-y-1' : 'cursor-not-allowed'
      }`}
    >
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
          Floor {slot.floor}
        </span>
        <div className={`px-2 py-0.5 rounded-md border text-[10px] font-bold uppercase tracking-wider ${style.badge}`}>
          {style.label}
        </div>
      </div>

      {/* Slot Center Identity */}
      <div className="flex items-center justify-between my-2">
        <div>
          <span className="font-extrabold text-2xl tracking-tight text-white group-hover:scale-105 transition-transform inline-block">
            {slot.slot_number}
          </span>
        </div>
        <div className="p-2 rounded-xl bg-slate-900/60 border border-white/5">
          {style.icon}
        </div>
      </div>

      {/* Footer Indicator */}
      <div className="text-[11px] text-slate-400 flex items-center justify-between pt-2 border-t border-white/5">
        {slot.status === 'AVAILABLE' ? (
          <span className="text-emerald-400 font-semibold group-hover:underline flex items-center gap-1">
            Book Now &rarr;
          </span>
        ) : (
          <span className="truncate">
            {slot.status === 'RESERVED' && 'Awaiting Gate Scan'}
            {slot.status === 'OCCUPIED' && 'Parked'}
            {slot.status === 'DISABLED' && 'Under Maintenance'}
          </span>
        )}
      </div>
    </div>
  );
};
