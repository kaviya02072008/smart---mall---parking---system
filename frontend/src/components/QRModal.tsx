import React from 'react';
import { Booking } from '../types';
import { QRCodeSVG } from 'qrcode.react';
import { X, Download, Printer, CheckCircle, Car, Calendar, ShieldCheck } from 'lucide-react';

interface QRModalProps {
  booking: Booking | null;
  onClose: () => void;
}

export const QRModal: React.FC<QRModalProps> = ({ booking, onClose }) => {
  if (!booking) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl text-center">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
          <CheckCircle className="w-3.5 h-3.5" />
          <span>Booking Pass Issued</span>
        </div>

        <h3 className="text-xl font-bold text-white mb-1">Digital Parking Pass</h3>
        <p className="text-xs text-slate-400 mb-6">Show this QR code at Smart Mall Gate Security Scanner</p>

        {/* QR Card Container */}
        <div className="p-6 rounded-2xl bg-white text-slate-900 shadow-xl inline-block border-4 border-slate-800 mb-6 relative group">
          <QRCodeSVG value={booking.qr_code} size={200} level="H" includeMargin={true} />
          <div className="mt-2 pt-2 border-t border-slate-200 text-[11px] font-mono font-bold text-slate-700">
            {booking.qr_code}
          </div>
        </div>

        {/* Ticket Details */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-left space-y-2.5 mb-6 text-xs">
          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-brand-400" /> Slot Reference:
            </span>
            <span className="font-bold text-white text-sm">Slot {booking.slot_number} (Floor {booking.floor})</span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-400" /> Vehicle Number:
            </span>
            <span className="font-mono font-bold text-slate-200 uppercase">{booking.vehicle_number} ({booking.vehicle_type})</span>
          </div>
          <div className="flex justify-between items-center text-slate-300">
            <span className="text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-amber-400" /> Duration & Total:
            </span>
            <span className="font-semibold text-emerald-400">{booking.duration} Hours (${booking.amount})</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={handlePrint}
            className="flex-1 py-3 px-4 rounded-xl border border-slate-700 bg-slate-800 text-slate-200 font-semibold hover:bg-slate-700 transition-colors text-xs flex items-center justify-center gap-2"
          >
            <Printer className="w-4 h-4" />
            <span>Print Pass</span>
          </button>
          <button
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl bg-brand-600 text-white font-bold hover:bg-brand-500 transition-colors text-xs"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
