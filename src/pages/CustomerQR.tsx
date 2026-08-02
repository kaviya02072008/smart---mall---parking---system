import { useLocation, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { ShieldCheck, CheckCircle2, ArrowLeft, Download, Share2 } from "lucide-react";

export default function CustomerQR() {
  const location = useLocation();
  const navigate = useNavigate();

  // Fallback sample booking if accessed directly
  const booking = location.state || {
    code: "SMP-A1-4921",
    customer: "Kaviya",
    vehicle: "TN39AB1234",
    vehicleType: "Car",
    slot: "A1",
    floor: "Ground Floor",
    duration: 1,
    price: 40,
    paymentMethod: "UPI (GPay)",
    paymentStatus: "Paid",
    bookingTime: new Date().toLocaleString(),
  };

  const qrData = JSON.stringify({
    code: booking.code || "SMP-A1-4921",
    vehicle: booking.vehicle || "TN39AB1234",
    slot: booking.slot || "A1",
  });

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 sm:p-6 lg:p-8 flex items-center justify-center font-sans">
      <div className="max-w-md w-full bg-slate-900/90 backdrop-blur-2xl border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative overflow-hidden">
        
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-600" />

        {/* Back Button */}
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={16} />
          <span>Back to Dashboard</span>
        </button>

        {/* Header */}
        <div className="text-center">
          <div className="inline-flex p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 mb-3">
            <CheckCircle2 size={36} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight">Booking Confirmed!</h1>
          <p className="text-xs text-slate-400 mt-1">Show this QR Code at the mall security gate</p>
        </div>

        {/* QR Code Container */}
        <div className="bg-white p-6 rounded-2xl shadow-xl flex flex-col items-center justify-center mx-auto w-64 h-64 border-4 border-emerald-500/30">
          <QRCodeSVG value={qrData} size={200} level="H" includeMargin />
        </div>
        <p className="text-center text-xs font-mono text-indigo-300 bg-indigo-950/60 py-1.5 px-3 rounded-lg border border-indigo-800/40 max-w-xs mx-auto">
          Pass Code: {booking.code || "SMP-A1-4921"}
        </p>

        {/* Receipt Details Box */}
        <div className="bg-slate-800/50 border border-slate-700/80 rounded-2xl p-5 space-y-3 text-sm">
          <div className="flex justify-between items-center pb-2 border-b border-slate-700/60">
            <span className="text-slate-400">Customer</span>
            <span className="font-semibold text-white">{booking.customer || booking.name || "Kaviya"}</span>
          </div>

          <div className="flex justify-between items-center pb-2 border-b border-slate-700/60">
            <span className="text-slate-400">Vehicle</span>
            <span className="font-bold text-white uppercase tracking-wider">{booking.vehicle}</span>
          </div>

          <div className="flex justify-between items-center pb-2 border-b border-slate-700/60">
            <span className="text-slate-400">Slot & Floor</span>
            <span className="font-bold text-emerald-400">{booking.slot} ({booking.floor})</span>
          </div>

          <div className="flex justify-between items-center pb-2 border-b border-slate-700/60">
            <span className="text-slate-400">Duration</span>
            <span className="font-semibold text-white">{booking.duration} Hour(s)</span>
          </div>

          <div className="flex justify-between items-center pb-2 border-b border-slate-700/60">
            <span className="text-slate-400">Payment</span>
            <span className="font-semibold text-indigo-300">{booking.paymentMethod}</span>
          </div>

          <div className="flex justify-between items-center pt-1">
            <span className="text-slate-400 font-semibold">Total Paid</span>
            <span className="text-xl font-extrabold text-emerald-400">₹{booking.price}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            onClick={() => navigate("/security/verify")}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md transition-all active:scale-95"
          >
            <ShieldCheck size={16} />
            <span>Verify via Security</span>
          </button>

          <button
            onClick={() => window.print()}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold py-3 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-700 transition-all active:scale-95"
          >
            <Download size={16} />
            <span>Save Receipt</span>
          </button>
        </div>

      </div>
    </div>
  );
}
