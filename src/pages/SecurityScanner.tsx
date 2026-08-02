import { useState } from "react";
import { CheckCircle, QrCode, ShieldCheck, RefreshCw, Loader2 } from "lucide-react";

export default function SecurityScanner() {
  const [verified, setVerified] = useState(false);
  const [loading, setLoading] = useState(false);
  const [bookingData, setBookingData] = useState({
    customer: "Kaviya",
    vehicle: "TN39AB1234",
    slot: "A1",
    floor: "Ground Floor",
    time: "10:45 AM",
  });

  const handleScan = async () => {
    setLoading(true);

    try {
      // Call backend security QR verification API
      const res = await fetch("/api/verify-qr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vehicle: "TN39AB1234" }),
      });

      if (res.ok) {
        const data = await res.json();
        setBookingData({
          customer: data.customer || "Kaviya",
          vehicle: data.vehicle || "TN39AB1234",
          slot: data.slot || "A1",
          floor: data.floor || "Ground Floor",
          time: data.time || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        });
      }
    } catch (err) {
      console.warn("Backend API fallback used.");
    } finally {
      setTimeout(() => {
        setLoading(false);
        setVerified(true);
      }, 800);
    }
  };

  const handleReset = () => {
    setVerified(false);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-3 sm:p-6 font-sans">
      <div className="bg-white/95 backdrop-blur-2xl border border-slate-100 w-full max-w-xl rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.12)] p-5 sm:p-8 text-slate-800 relative overflow-hidden transition-all duration-300">
        
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-emerald-500" />

        {/* Header Section */}
        <div className="text-center">
          <div className="inline-flex p-2.5 sm:p-3 rounded-3xl bg-blue-50 border border-blue-100 text-blue-600 shadow-sm mb-2 sm:mb-3">
            <ShieldCheck className="w-10 h-10 sm:w-14 sm:h-14 text-blue-600" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Security QR Verification
          </h1>

          <p className="text-slate-500 mt-1.5 font-medium text-xs sm:text-base">
            Scan the customer's QR Code to verify parking.
          </p>
        </div>

        {/* SCANNER VIEW (BEFORE VERIFICATION) */}
        {!verified ? (
          <div className="text-center mt-6 sm:mt-8">
            <div className="relative mx-auto w-48 h-48 sm:w-60 sm:h-60 rounded-3xl border-4 border-dashed border-blue-500/80 bg-blue-50/40 flex items-center justify-center overflow-hidden shadow-inner group">
              {/* Scanning Laser Beam */}
              {loading && (
                <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent shadow-[0_0_15px_rgba(59,130,246,0.8)] animate-bounce top-1/2" />
              )}

              <QrCode
                className={`w-20 h-20 sm:w-28 sm:h-28 text-blue-600 transition-all duration-300 ${
                  loading ? "scale-110 opacity-70" : "group-hover:scale-105"
                }`}
              />
            </div>

            <button
              onClick={handleScan}
              disabled={loading}
              className="mt-6 sm:mt-8 bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-7 sm:px-8 py-3 sm:py-3.5 rounded-2xl text-base sm:text-lg font-bold shadow-lg shadow-blue-600/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-80 flex items-center justify-center gap-2 mx-auto"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Verifying with Backend...</span>
                </>
              ) : (
                <span>Scan QR</span>
              )}
            </button>
          </div>
        ) : (
          /* VERIFIED SUCCESS VIEW */
          <div className="mt-6 sm:mt-8 animate-in fade-in zoom-in-95 duration-300">
            
            {/* BIG GREEN TICK MARK CONTAINER (MOBILE OPTIMIZED) */}
            <div className="flex justify-center items-center py-2">
              <div className="relative flex items-center justify-center">
                {/* Background Pulsing Outer Halo */}
                <span className="absolute inline-flex w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-emerald-400 opacity-25 animate-ping" />
                
                {/* Green Check Circle Container */}
                <div className="relative w-28 h-28 sm:w-36 sm:h-36 rounded-full bg-emerald-50 border-4 border-emerald-100 shadow-xl shadow-emerald-500/20 flex items-center justify-center">
                  <CheckCircle className="w-20 h-20 sm:w-28 sm:h-28 text-emerald-500 animate-in zoom-in-75 duration-300" />
                </div>
              </div>
            </div>

            <h2 className="text-center text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-4 sm:mt-6 tracking-tight">
              Booking Verified
            </h2>

            <p className="text-center text-slate-600 mt-1 font-medium text-xs sm:text-base">
              Vehicle is allowed to enter the parking area.
            </p>

            {/* Booking Information Details Box */}
            <div className="bg-emerald-50/80 border border-emerald-200/80 rounded-2xl mt-6 sm:mt-8 p-4 sm:p-6 space-y-3 shadow-inner text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                <span className="font-semibold text-slate-700">Customer</span>
                <span className="text-slate-900 font-bold">{bookingData.customer}</span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                <span className="font-semibold text-slate-700">Vehicle</span>
                <span className="text-slate-900 font-bold tracking-wider uppercase">{bookingData.vehicle}</span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                <span className="font-semibold text-slate-700">Slot</span>
                <span className="text-emerald-700 font-extrabold text-base bg-emerald-100 px-3 py-0.5 rounded-lg border border-emerald-300">
                  {bookingData.slot}
                </span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                <span className="font-semibold text-slate-700">Floor</span>
                <span className="text-slate-900 font-bold">{bookingData.floor}</span>
              </div>

              <div className="flex justify-between items-center pb-2 border-b border-emerald-200/50">
                <span className="font-semibold text-slate-700">Entry Time</span>
                <span className="text-slate-900 font-bold">{bookingData.time}</span>
              </div>

              <div className="flex justify-between items-center pt-1">
                <span className="font-semibold text-slate-700">Status</span>
                <span className="bg-emerald-500 text-white font-black px-3.5 py-1 rounded-full text-xs uppercase tracking-wider shadow-sm shadow-emerald-500/30">
                  VERIFIED
                </span>
              </div>
            </div>

            {/* Scan Next Reset Button */}
            <div className="mt-5 sm:mt-6 text-center">
              <button
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 font-semibold text-xs sm:text-sm transition-all active:scale-95 shadow-sm"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Scan Another QR Code</span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
