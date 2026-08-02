import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Car,
  Clock,
  ShieldCheck,
  Tag,
  X,
  Sparkles,
  CreditCard,
  QrCode,
  Banknote,
  Lock,
  Loader2,
} from "lucide-react";

type BookingModalProps = {
  slot: string;
  isOpen: boolean;
  onClose: () => void;
  onBooked: () => void;
  isDarkMode?: boolean;
};

export default function BookingModal({
  slot,
  isOpen,
  onClose,
  onBooked,
  isDarkMode = true,
}: BookingModalProps) {
  const navigate = useNavigate();

  const [vehicleNumber, setVehicleNumber] = useState("");
  const [vehicleType, setVehicleType] = useState("Car");
  const [duration, setDuration] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "cash">("upi");
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [loading, setLoading] = useState(false);

  const price = duration * 40;

  if (!isOpen) return null;

  const handleBooking = async () => {
    if (!vehicleNumber.trim()) {
      alert("Please enter your vehicle number.");
      return;
    }

    if (paymentMethod === "upi" && !upiId.trim()) {
      alert("Please enter your UPI ID (e.g., username@upi).");
      return;
    }

    if (paymentMethod === "card" && !cardNumber.trim()) {
      alert("Please enter your card number.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        name: "Customer",
        vehicle: vehicleNumber.trim().toUpperCase(),
        vehicleType,
        slot,
        floor: "Ground Floor",
        duration,
        price,
        paymentMethod:
          paymentMethod === "upi"
            ? `UPI (${upiId || "GPay"})`
            : paymentMethod === "card"
            ? `Card (**** ${cardNumber.slice(-4) || "1234"})`
            : "Pay at Counter (Cash)",
      };

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to complete booking.");
      }

      onBooked();
      onClose();

      // Navigate to QR code pass with backend response payload
      navigate("/customer/qr", {
        state: data,
      });
    } catch (err: any) {
      alert(err.message || "An error occurred during booking.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`fixed inset-0 flex justify-center items-center z-50 p-4 transition-all duration-300 backdrop-blur-md ${
        isDarkMode ? "bg-slate-950/80" : "bg-slate-900/40"
      }`}
    >
      {/* Modal Container */}
      <div
        className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200 border transition-all ${
          isDarkMode
            ? "bg-slate-900/95 backdrop-blur-2xl border-slate-800/90 text-slate-100 shadow-2xl shadow-indigo-500/10"
            : "bg-white/95 backdrop-blur-2xl border-slate-100 text-slate-800 shadow-2xl"
        }`}
      >
        {/* Top Accent Line */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-purple-600" />

        {/* Header */}
        <div
          className={`flex items-center justify-between mb-6 pb-4 border-b ${
            isDarkMode ? "border-slate-800/80" : "border-slate-100"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`p-3 rounded-2xl border ${
                isDarkMode
                  ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400"
                  : "bg-blue-50 border-blue-100 text-blue-600"
              }`}
            >
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2
                className={`text-2xl font-bold tracking-tight ${
                  isDarkMode ? "text-white" : "text-slate-900"
                }`}
              >
                Book Parking Slot
              </h2>
              <p
                className={`text-xs font-medium mt-0.5 ${
                  isDarkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Complete details to reserve your parking spot
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className={`p-2 rounded-xl transition-colors ${
              isDarkMode
                ? "text-slate-400 hover:text-white hover:bg-slate-800/80"
                : "text-slate-400 hover:text-slate-700 hover:bg-slate-100"
            }`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Form Fields */}
        <div className="space-y-4 max-h-[75vh] overflow-y-auto pr-1">

          {/* Slot Number */}
          <div>
            <label
              className={`block mb-1.5 text-sm font-semibold flex items-center gap-2 ${
                isDarkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <Tag size={16} className="text-emerald-500" />
              Slot Number
            </label>

            <div className="relative">
              <input
                value={slot}
                readOnly
                className={`w-full rounded-2xl p-3 font-bold text-lg cursor-not-allowed outline-none shadow-inner border ${
                  isDarkMode
                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                    : "bg-emerald-50/70 border-emerald-200/80 text-emerald-800"
                }`}
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                Selected
              </span>
            </div>
          </div>

          {/* Vehicle Number */}
          <div>
            <label
              className={`block mb-1.5 text-sm font-semibold flex items-center gap-2 ${
                isDarkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <Car size={16} className="text-blue-500" />
              Vehicle Number
            </label>

            <input
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value)}
              placeholder="TN39AB1234"
              className={`w-full rounded-2xl p-3 font-semibold uppercase tracking-wider outline-none transition-all border ${
                isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-white placeholder-slate-500 focus:ring-2 focus:ring-indigo-500/50"
                  : "bg-slate-50/80 border-slate-200 text-slate-900 placeholder:text-slate-400 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              }`}
            />
          </div>

          {/* Vehicle Type */}
          <div>
            <label
              className={`block mb-1.5 text-sm font-semibold ${
                isDarkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              Vehicle Type
            </label>

            <div className="relative">
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className={`w-full rounded-2xl p-3 font-medium outline-none appearance-none cursor-pointer border ${
                  isDarkMode
                    ? "bg-slate-800/80 border-slate-700 text-white focus:ring-2 focus:ring-indigo-500/50"
                    : "bg-slate-50/80 border-slate-200 text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                }`}
              >
                <option value="Car">Car</option>
                <option value="Bike">Bike</option>
                <option value="SUV">SUV</option>
                <option value="EV">EV</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Duration */}
          <div>
            <label
              className={`block mb-1.5 text-sm font-semibold flex items-center gap-2 ${
                isDarkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <Clock size={16} className="text-amber-500" />
              Duration (Hours)
            </label>

            <div className="relative">
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className={`w-full rounded-2xl p-3 font-medium outline-none appearance-none cursor-pointer border ${
                  isDarkMode
                    ? "bg-slate-800/80 border-slate-700 text-white focus:ring-2 focus:ring-indigo-500/50"
                    : "bg-slate-50/80 border-slate-200 text-slate-800 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                }`}
              >
                {[1, 2, 3, 4, 5, 6].map((hour) => (
                  <option key={hour} value={hour}>
                    {hour} Hour{hour > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div>
            <label
              className={`block mb-2 text-sm font-semibold flex items-center justify-between ${
                isDarkMode ? "text-slate-300" : "text-slate-700"
              }`}
            >
              <span>Payment Options</span>
              <span className="text-xs text-blue-500 font-medium flex items-center gap-1">
                <Lock size={12} /> 256-Bit Encrypted
              </span>
            </label>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("upi")}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  paymentMethod === "upi"
                    ? "border-blue-500 bg-blue-500/10 text-blue-400 ring-2 ring-blue-500/20"
                    : isDarkMode
                    ? "border-slate-700 bg-slate-800/40 text-slate-300 hover:bg-slate-800"
                    : "border-slate-200 bg-slate-50/80 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <QrCode size={18} className="text-blue-500" />
                <span>UPI / GPay</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  paymentMethod === "card"
                    ? "border-blue-500 bg-blue-500/10 text-blue-400 ring-2 ring-blue-500/20"
                    : isDarkMode
                    ? "border-slate-700 bg-slate-800/40 text-slate-300 hover:bg-slate-800"
                    : "border-slate-200 bg-slate-50/80 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <CreditCard size={18} className="text-purple-500" />
                <span>Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("cash")}
                className={`p-3 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-xs font-bold ${
                  paymentMethod === "cash"
                    ? "border-blue-500 bg-blue-500/10 text-blue-400 ring-2 ring-blue-500/20"
                    : isDarkMode
                    ? "border-slate-700 bg-slate-800/40 text-slate-300 hover:bg-slate-800"
                    : "border-slate-200 bg-slate-50/80 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <Banknote size={18} className="text-emerald-500" />
                <span>Counter</span>
              </button>
            </div>
          </div>

          {/* Dynamic Payment Field */}
          {paymentMethod === "upi" && (
            <div className="animate-in fade-in duration-200">
              <label className={`block mb-1 text-xs font-semibold ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                UPI ID (GPay / PhonePe / Paytm)
              </label>
              <input
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="mobileOrUsername@upi"
                className={`w-full border rounded-xl p-2.5 text-sm font-medium outline-none ${
                  isDarkMode
                    ? "border-slate-700 bg-slate-800/80 text-white placeholder-slate-500"
                    : "border-slate-200 bg-slate-50/80 text-slate-800"
                }`}
              />
            </div>
          )}

          {paymentMethod === "card" && (
            <div className="animate-in fade-in duration-200">
              <label className={`block mb-1 text-xs font-semibold ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
                Card Number
              </label>
              <input
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                placeholder="4532 •••• •••• 8921"
                maxLength={19}
                className={`w-full border rounded-xl p-2.5 text-sm font-mono outline-none ${
                  isDarkMode
                    ? "border-slate-700 bg-slate-800/80 text-white placeholder-slate-500"
                    : "border-slate-200 bg-slate-50/80 text-slate-800"
                }`}
              />
            </div>
          )}

          {paymentMethod === "cash" && (
            <div className={`p-3 rounded-xl text-xs font-medium ${
              isDarkMode
                ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
                : "bg-emerald-50 border border-emerald-100 text-emerald-800"
            }`}>
              💡 You can pay cash or scan QR code directly at the mall entry gate counter.
            </div>
          )}

          {/* Total Price Card */}
          <div
            className={`rounded-2xl p-4 flex items-center justify-between shadow-inner border ${
              isDarkMode
                ? "bg-gradient-to-r from-blue-950/60 via-indigo-950/60 to-purple-950/60 border-indigo-500/30"
                : "bg-gradient-to-br from-blue-50 via-indigo-50/60 to-blue-100/50 border-blue-200/80"
            }`}
          >
            <div>
              <h3
                className={`font-bold text-sm flex items-center gap-1.5 ${
                  isDarkMode ? "text-slate-300" : "text-slate-800"
                }`}
              >
                <Sparkles size={16} className="text-blue-500" />
                Total Price
              </h3>
              <p
                className={`text-xs mt-0.5 ${
                  isDarkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Rate: ₹40 per hour
              </p>
            </div>

            <p className="text-3xl font-black text-blue-500 tracking-tight">
              ₹{price}
            </p>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              onClick={onClose}
              disabled={loading}
              className={`px-5 py-2.5 rounded-xl border font-semibold transition-all duration-200 active:scale-95 text-sm ${
                isDarkMode
                  ? "border-slate-700 hover:bg-slate-800 text-slate-300"
                  : "border-slate-200 hover:bg-slate-100 text-slate-700"
              }`}
            >
              Cancel
            </button>

            <button
              onClick={handleBooking}
              disabled={loading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold shadow-lg shadow-blue-600/25 transition-all transform hover:-translate-y-0.5 active:translate-y-0 active:scale-95 text-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Confirm Booking</span>
              )}
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
