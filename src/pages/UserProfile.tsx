import { User, Mail, Phone, Car, Shield, Award } from "lucide-react";

export default function UserProfile() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Profile Card */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-purple-600 to-pink-600" />

          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-purple-600 to-pink-600 p-1 shadow-xl">
              <div className="w-full h-full rounded-full bg-slate-900 flex items-center justify-center text-3xl font-extrabold text-white">
                K
              </div>
            </div>

            <div className="text-center sm:text-left space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-3xl font-extrabold text-white">Kaviya</h1>
                <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold px-2.5 py-0.5 rounded-full">
                  VIP Customer
                </span>
              </div>
              <p className="text-slate-400 text-sm">Registered Smart Mall Parking User</p>
              <p className="text-xs text-indigo-400 font-mono">Member ID: SMP-CUST-88392</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800">
            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
              <Mail className="text-purple-400" size={20} />
              <div>
                <span className="text-xs text-slate-500 block">Email</span>
                <span className="text-sm font-semibold text-slate-200">kaviya@smartmall.com</span>
              </div>
            </div>

            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
              <Phone className="text-pink-400" size={20} />
              <div>
                <span className="text-xs text-slate-500 block">Phone</span>
                <span className="text-sm font-semibold text-slate-200">+91 98765 43210</span>
              </div>
            </div>

            <div className="bg-slate-800/40 p-4 rounded-2xl border border-slate-800 flex items-center gap-3">
              <Car className="text-indigo-400" size={20} />
              <div>
                <span className="text-xs text-slate-500 block">Primary Vehicle</span>
                <span className="text-sm font-bold text-white uppercase">TN39AB1234</span>
              </div>
            </div>
          </div>
        </div>

        {/* Saved Vehicles & Preferences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Car className="text-indigo-400" size={20} />
              Saved Vehicles
            </h2>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/80 flex items-center justify-between">
                <div>
                  <p className="font-bold text-white uppercase">TN39AB1234</p>
                  <p className="text-xs text-slate-400">Car • Primary Vehicle</p>
                </div>
                <span className="text-xs bg-indigo-500/20 text-indigo-300 font-bold px-2.5 py-1 rounded-lg">
                  Active
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-800/50 border border-slate-700/80 flex items-center justify-between">
                <div>
                  <p className="font-bold text-white uppercase">TN39XY9876</p>
                  <p className="text-xs text-slate-400">SUV • Secondary Vehicle</p>
                </div>
                <span className="text-xs bg-slate-700 text-slate-300 font-bold px-2.5 py-1 rounded-lg">
                  Saved
                </span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Award className="text-amber-400" size={20} />
              Smart Pass Rewards
            </h2>

            <div className="bg-gradient-to-br from-amber-500/10 via-slate-800/50 to-amber-500/5 border border-amber-500/30 p-5 rounded-2xl space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-slate-300 text-sm font-semibold">Reward Balance</span>
                <span className="text-2xl font-black text-amber-400">450 Pts</span>
              </div>
              <p className="text-xs text-slate-400">Earn 10 points on every ₹40 parking booking.</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
