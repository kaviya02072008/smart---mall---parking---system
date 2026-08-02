import { useState, useEffect } from "react";
import { Bell, CheckCircle2, Info, Clock, AlertTriangle, Loader2 } from "lucide-react";

export default function Notifications() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications")
      .then((res) => res.json())
      .then((data) => setNotifications(data))
      .catch(() => {
        setNotifications([
          {
            id: 1,
            title: "Welcome to Smart Mall Parking",
            message: "Easily reserve your parking slot and scan QR code at entry.",
            timestamp: new Date().toLocaleTimeString(),
          },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Bell size={26} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Notifications
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Live updates regarding your bookings & parking slots
            </p>
          </div>
        </div>

        {/* List */}
        {loading ? (
          <div className="flex items-center justify-center p-12 text-slate-400">
            <Loader2 className="animate-spin mr-2" size={24} />
            <span>Fetching live notifications...</span>
          </div>
        ) : notifications.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
            <Bell size={48} className="mx-auto text-slate-600 mb-3" />
            <p className="font-semibold text-lg">No new notifications</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 hover:border-slate-700 p-5 rounded-2xl transition-all shadow-md flex items-start gap-4"
              >
                <div className="p-2.5 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 mt-0.5">
                  <Info size={20} />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-white text-base">{n.title}</h3>
                    <span className="text-xs text-slate-500 flex items-center gap-1">
                      <Clock size={12} />
                      {n.timestamp}
                    </span>
                  </div>
                  <p className="text-slate-300 text-sm mt-1">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
