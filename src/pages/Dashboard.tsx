import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import BookingModal from "@/components/BookingModal";
import {
  Car,
  ParkingCircle,
  CheckCircle,
  Clock,
  Moon,
  Sun,
  RefreshCw,
} from "lucide-react";

export default function Dashboard() {
  const [floor, setFloor] = useState("Ground Floor");
  const [selectedSlot, setSelectedSlot] = useState("");
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    available: 48,
    occupied: 0,
    reserved: 0,
    todaysBookings: 90,
  });

  const [slots, setSlots] = useState([
    { id: "A1", status: "available" },
    { id: "A2", status: "available" },
    { id: "A3", status: "occupied" },
    { id: "A4", status: "available" },
    { id: "A5", status: "available" },
    { id: "A6", status: "available" },
    { id: "A7", status: "available" },
    { id: "A8", status: "reserved" },
    { id: "A9", status: "available" },
    { id: "A10", status: "available" },
    { id: "A11", status: "available" },
    { id: "A12", status: "available" },
  ]);

  // Fetch Stats & Slots from Backend API
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [statsRes, slotsRes] = await Promise.all([
        fetch("/api/stats"),
        fetch(`/api/slots?floor=${encodeURIComponent(floor)}`),
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (slotsRes.ok) {
        const slotsData = await slotsRes.json();
        setSlots(slotsData);
      }
    } catch (err) {
      console.warn("Backend not reached, using local state fallback.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [floor]);

  const getColor = (status: string) => {
    if (isDarkMode) {
      switch (status) {
        case "available":
          return "bg-emerald-500/10 border-2 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/20 hover:border-emerald-400 shadow-lg shadow-emerald-500/10";
        case "occupied":
          return "bg-rose-500/10 border-2 border-rose-500/40 text-rose-400";
        case "reserved":
          return "bg-amber-500/10 border-2 border-amber-500/40 text-amber-400";
        default:
          return "bg-slate-800/40 border-2 border-slate-700 text-slate-400";
      }
    } else {
      switch (status) {
        case "available":
          return "bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20";
        case "occupied":
          return "bg-rose-500 text-white opacity-90";
        case "reserved":
          return "bg-amber-500 text-white opacity-90";
        default:
          return "bg-slate-400 text-white";
      }
    }
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-300 p-4 sm:p-6 lg:p-8 font-sans relative overflow-hidden ${
        isDarkMode
          ? "bg-slate-950 text-slate-100"
          : "bg-slate-50 text-slate-800"
      }`}
    >
      {/* Background Ambient Glows */}
      {isDarkMode && (
        <>
          <div className="absolute -top-40 -left-40 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute top-1/3 -right-40 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-40 left-1/3 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl pointer-events-none" />
        </>
      )}

      <div className="max-w-7xl mx-auto space-y-8 relative z-10">

        {/* Top Header & Navigation Bar */}
        <div
          className={`rounded-3xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 transition-all duration-300 ${
            isDarkMode
              ? "bg-slate-900/60 backdrop-blur-xl border border-slate-800/80 shadow-2xl"
              : "bg-white border border-slate-200/80 shadow-sm"
          }`}
        >
          {/* Title Section */}
          <div className="flex items-center justify-between lg:justify-start gap-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-2xl">
                  🚗
                </span>
                <h1
                  className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${
                    isDarkMode
                      ? "bg-gradient-to-r from-white via-slate-100 to-slate-400 bg-clip-text text-transparent"
                      : "text-slate-900"
                  }`}
                >
                  Smart Mall Parking Dashboard
                </h1>
              </div>
              <p
                className={`mt-2 text-sm sm:text-base font-medium pl-1 ${
                  isDarkMode ? "text-slate-400" : "text-slate-500"
                }`}
              >
                Manage parking slots efficiently.
              </p>
            </div>
          </div>

          {/* Action Buttons & Theme Switcher */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Refresh Live Data */}
            <button
              onClick={fetchDashboardData}
              disabled={loading}
              className={`p-3 rounded-2xl border transition-all duration-300 flex items-center gap-2 font-semibold ${
                isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-slate-300 hover:bg-slate-800"
                  : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
              }`}
              title="Refresh Live Data"
            >
              <RefreshCw size={18} className={loading ? "animate-spin text-indigo-400" : ""} />
            </button>

            {/* Theme Switcher Toggle */}
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-3 rounded-2xl border transition-all duration-300 flex items-center gap-2 font-semibold ${
                isDarkMode
                  ? "bg-slate-800/80 border-slate-700 text-amber-400 hover:bg-slate-800"
                  : "bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200"
              }`}
              title="Toggle Light/Dark Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              <span className="text-xs uppercase tracking-wider hidden sm:inline">
                {isDarkMode ? "Light Mode" : "Dark Mode"}
              </span>
            </button>

            <button
              onClick={() => navigate("/customer/history")}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-indigo-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              📋 Booking History
            </button>

            <button
              onClick={() => navigate("/customer/profile")}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-purple-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              👤 My Profile
            </button>

            <button
              onClick={() => navigate("/customer/notifications")}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-amber-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              🔔 Notifications
            </button>

            <button
              onClick={() => navigate("/customer/contact")}
              className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-emerald-500/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0"
            >
              📞 Contact Us
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Available */}
          <div
            className={`rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden border ${
              isDarkMode
                ? "bg-slate-900/60 backdrop-blur-xl border-slate-800/80 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/10"
                : "bg-white border-slate-200/80 hover:shadow-md"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm font-medium tracking-wide uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Available
                </p>
                <h2 className="text-4xl font-extrabold text-emerald-400 mt-2 tracking-tight">
                  {stats.available}
                </h2>
              </div>
              <div className={`p-3.5 rounded-2xl ${isDarkMode ? "bg-emerald-500/10 text-emerald-400" : "bg-emerald-50 text-emerald-600"}`}>
                <ParkingCircle size={38} />
              </div>
            </div>
          </div>

          {/* Occupied */}
          <div
            className={`rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden border ${
              isDarkMode
                ? "bg-slate-900/60 backdrop-blur-xl border-slate-800/80 hover:border-rose-500/40 hover:shadow-xl hover:shadow-rose-500/10"
                : "bg-white border-slate-200/80 hover:shadow-md"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm font-medium tracking-wide uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Occupied
                </p>
                <h2 className="text-4xl font-extrabold text-rose-500 mt-2 tracking-tight">
                  {stats.occupied}
                </h2>
              </div>
              <div className={`p-3.5 rounded-2xl ${isDarkMode ? "bg-rose-500/10 text-rose-400" : "bg-rose-50 text-rose-500"}`}>
                <Car size={38} />
              </div>
            </div>
          </div>

          {/* Reserved */}
          <div
            className={`rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden border ${
              isDarkMode
                ? "bg-slate-900/60 backdrop-blur-xl border-slate-800/80 hover:border-amber-500/40 hover:shadow-xl hover:shadow-amber-500/10"
                : "bg-white border-slate-200/80 hover:shadow-md"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm font-medium tracking-wide uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Reserved
                </p>
                <h2 className="text-4xl font-extrabold text-amber-400 mt-2 tracking-tight">
                  {stats.reserved}
                </h2>
              </div>
              <div className={`p-3.5 rounded-2xl ${isDarkMode ? "bg-amber-500/10 text-amber-400" : "bg-amber-50 text-amber-500"}`}>
                <Clock size={38} />
              </div>
            </div>
          </div>

          {/* Today's Bookings */}
          <div
            className={`rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden border ${
              isDarkMode
                ? "bg-slate-900/60 backdrop-blur-xl border-slate-800/80 hover:border-blue-500/40 hover:shadow-xl hover:shadow-blue-500/10"
                : "bg-white border-slate-200/80 hover:shadow-md"
            }`}
          >
            <div className="flex justify-between items-start">
              <div>
                <p className={`text-sm font-medium tracking-wide uppercase ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                  Today's Bookings
                </p>
                <h2 className="text-4xl font-extrabold text-blue-400 mt-2 tracking-tight">
                  {stats.todaysBookings}
                </h2>
              </div>
              <div className={`p-3.5 rounded-2xl ${isDarkMode ? "bg-blue-500/10 text-blue-400" : "bg-blue-50 text-blue-600"}`}>
                <CheckCircle size={38} />
              </div>
            </div>
          </div>
        </div>

        {/* Live Parking Grid Container */}
        <div
          className={`rounded-3xl p-6 sm:p-8 space-y-6 transition-all duration-300 border ${
            isDarkMode
              ? "bg-slate-900/60 backdrop-blur-xl border-slate-800/80 shadow-2xl"
              : "bg-white border-slate-200/80 shadow-sm"
          }`}
        >
          {/* Floor Selection */}
          <div
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b ${
              isDarkMode ? "border-slate-800" : "border-slate-100"
            }`}
          >
            <div>
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <h2 className={`text-2xl font-bold tracking-tight ${isDarkMode ? "text-white" : "text-slate-900"}`}>
                  Live Parking Slots
                </h2>
              </div>
              <p className={`text-sm mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
                Current Floor: <span className="text-indigo-400 font-semibold">{floor}</span>
              </p>
            </div>

            <div className="relative">
              <select
                value={floor}
                onChange={(e) => setFloor(e.target.value)}
                className={`w-full sm:w-auto rounded-2xl px-5 py-3 pr-10 outline-none cursor-pointer appearance-none font-medium transition-all ${
                  isDarkMode
                    ? "bg-slate-800/90 text-slate-100 border border-slate-700 focus:ring-2 focus:ring-indigo-500/50"
                    : "bg-slate-50 text-slate-800 border border-slate-200 focus:ring-2 focus:ring-blue-500/20"
                }`}
              >
                <option value="Ground Floor">Ground Floor</option>
                <option value="Floor 1">Floor 1</option>
                <option value="Floor 2">Floor 2</option>
                <option value="Floor 3">Floor 3</option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-400">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 20 20">
                  <path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
                </svg>
              </div>
            </div>
          </div>

          {/* Legend */}
          <div
            className={`flex flex-wrap items-center gap-6 rounded-2xl px-5 py-3.5 border ${
              isDarkMode
                ? "bg-slate-800/40 border-slate-800"
                : "bg-slate-50 border-slate-100"
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50" />
              <span className={`text-sm font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Available
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-3.5 h-3.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50" />
              <span className={`text-sm font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Occupied
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-3.5 h-3.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50" />
              <span className={`text-sm font-medium ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                Reserved
              </span>
            </div>
          </div>

          {/* Parking Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 pt-2">
            {slots.map((slot) => (
              <button
                key={slot.id}
                onClick={() => {
                  if (slot.status === "available") {
                    setSelectedSlot(slot.id);
                    setIsBookingOpen(true);
                  }
                }}
                className={`${getColor(
                  slot.status
                )} rounded-2xl h-32 p-4 transition-all duration-300 flex flex-col justify-between items-center text-center backdrop-blur-md ${
                  slot.status === "available"
                    ? "cursor-pointer hover:scale-105"
                    : "cursor-not-allowed"
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md ${
                    isDarkMode ? "bg-slate-900/60 text-slate-300" : "bg-white/30 text-white"
                  }`}>
                    Slot
                  </span>
                  {slot.status === "available" && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  )}
                </div>

                <div>
                  <h2 className="text-2xl font-black tracking-tight">{slot.id}</h2>
                  <p className="capitalize text-xs font-medium mt-0.5 opacity-90">
                    {slot.status}
                  </p>
                </div>

                {slot.status === "available" ? (
                  <p className={`text-[11px] font-bold px-2.5 py-1 rounded-lg w-full truncate ${
                    isDarkMode
                      ? "bg-emerald-500/20 border border-emerald-500/30 text-emerald-300"
                      : "bg-white/20 border border-white/30 text-white"
                  }`}>
                    Click to Book
                  </p>
                ) : (
                  <div className="h-6" />
                )}
              </button>
            ))}
          </div>

        </div>

      </div>

      <BookingModal
        slot={selectedSlot}
        isOpen={isBookingOpen}
        onClose={() => setIsBookingOpen(false)}
        isDarkMode={isDarkMode}
        onBooked={() => {
          fetchDashboardData();
        }}
      />
    </div>
  );
}
