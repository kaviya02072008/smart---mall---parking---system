import React from 'react';
import { Car, Shield, CheckCircle2, Zap } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-auto border-t border-slate-800 bg-slate-950/80 text-slate-400 py-8 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg text-white mb-3">
              <Car className="w-5 h-5 text-brand-400" />
              <span>Smart Mall Parking</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Automated real-time multi-floor vehicle parking reservation & security verification system.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-3">Color Indicators</h4>
            <ul className="space-y-2 text-xs">
              <li className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
                <span className="text-slate-300 font-medium">Green</span> - Available Slot
              </li>
              <li className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50"></span>
                <span className="text-slate-300 font-medium">Yellow</span> - Reserved (Pending QR Scan)
              </li>
              <li className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span>
                <span className="text-slate-300 font-medium">Red</span> - Occupied (Vehicle Parked)
              </li>
              <li className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-slate-500"></span>
                <span className="text-slate-300 font-medium">Grey</span> - Maintenance / Disabled
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-3">User Portals</h4>
            <ul className="space-y-1.5 text-xs">
              <li><span className="text-slate-400 hover:text-brand-400">Customer Reservation</span></li>
              <li><span className="text-slate-400 hover:text-brand-400">Gate Security Scanner</span></li>
              <li><span className="text-slate-400 hover:text-brand-400">Admin Control Center</span></li>
              <li><span className="text-slate-400 hover:text-brand-400">Live Analytics</span></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-slate-200 text-xs uppercase tracking-wider mb-3">System Features</h4>
            <div className="space-y-2 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Zap className="w-3.5 h-3.5 text-brand-400" />
                <span>Socket.IO Real-time Sync</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Shield className="w-3.5 h-3.5 text-purple-400" />
                <span>JWT Secure Auth</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>QR Gate Verification</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 border-t border-slate-800/80 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>© 2026 Smart Mall Parking Systems Inc. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="text-slate-400">Node.js + Express</span>
            <span>•</span>
            <span className="text-slate-400">PostgreSQL</span>
            <span>•</span>
            <span className="text-slate-400">React + TypeScript</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
