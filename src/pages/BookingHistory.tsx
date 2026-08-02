import { useState, useEffect } from "react";
import { History, Search, QrCode, CheckCircle2, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function BookingHistory() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    fetch("/api/bookings/history")
      .then((res) => res.json())
      .then((data) => {
        setHistory(data);
      })
      .catch(() => {
        // Fallback sample data if server not running
        setHistory([
          {
            id: 1,
            booking_code: "SMP-A1-4921",
            customer_name: "Kaviya",
            vehicle_number: "TN39AB1234",
            vehicle_type: "Car",
            slot_id: "A1",
            floor: "Ground Floor",
            duration: 1,
            price: 40,
            payment_method: "UPI (GPay)",
            payment_status: "Paid",
            booking_time: new Date().toLocaleString(),
          },
        ]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredHistory = history.filter(
    (b) =>
      b.vehicle_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.slot_id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.booking_code?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-6xl mx-auto space-y-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl shadow-xl">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-3 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400">
                <History size={26} />
              </div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">
                Booking History
              </h1>
            </div>
            <p className="text-slate-400 text-sm mt-1">
              View all past and current parking reservations
            </p>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search vehicle or slot..."
              className="w-full bg-slate-800/80 border border-slate-700 rounded-2xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        {/* History Table / Cards */}
        {loading ? (
          <div className="flex items-center justify-center p-12 text-slate-400">
            <Loader2 className="animate-spin mr-2" size={24} />
            <span>Loading history from database...</span>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-12 text-center text-slate-400">
            <History size={48} className="mx-auto text-slate-600 mb-3" />
            <p className="font-semibold text-lg">No bookings found</p>
            <p className="text-xs text-slate-500 mt-1">Book a slot on the dashboard to see your history here.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredHistory.map((b) => (
              <div
                key={b.id || b.booking_code}
                className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl p-6 hover:border-slate-700 transition-all space-y-4 shadow-lg"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-xs text-indigo-400 font-mono font-semibold block">
                      {b.booking_code || `SMP-${b.slot_id}`}
                    </span>
                    <h3 className="text-lg font-bold text-white uppercase tracking-wider mt-0.5">
                      {b.vehicle_number}
                    </h3>
                  </div>

                  <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-extrabold flex items-center gap-1">
                    <CheckCircle2 size={12} />
                    {b.payment_status || "Paid"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <span className="text-slate-500 block">Slot & Floor</span>
                    <span className="font-bold text-slate-200">{b.slot_id || b.slot} ({b.floor})</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Duration</span>
                    <span className="font-bold text-slate-200">{b.duration} Hours</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Payment Method</span>
                    <span className="font-bold text-slate-200">{b.payment_method || "UPI"}</span>
                  </div>

                  <div>
                    <span className="text-slate-500 block">Total Amount</span>
                    <span className="font-bold text-emerald-400 text-sm">₹{b.price}</span>
                  </div>
                </div>

                <div className="pt-2 flex items-center justify-between border-t border-slate-800 text-xs">
                  <span className="text-slate-500">{b.booking_time}</span>
                  
                  <button
                    onClick={() =>
                      navigate("/customer/qr", {
                        state: {
                          code: b.booking_code,
                          customer: b.customer_name,
                          vehicle: b.vehicle_number,
                          vehicleType: b.vehicle_type,
                          slot: b.slot_id,
                          floor: b.floor,
                          duration: b.duration,
                          price: b.price,
                          paymentMethod: b.payment_method,
                        },
                      })
                    }
                    className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-3.5 py-1.5 rounded-xl flex items-center gap-1.5 transition-all"
                  >
                    <QrCode size={14} />
                    <span>View QR Pass</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
