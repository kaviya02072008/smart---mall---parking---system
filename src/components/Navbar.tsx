import { Link, useLocation } from "react-router-dom";
import { Car, ShieldCheck, History, User, Bell, PhoneCall, LayoutDashboard } from "lucide-react";

export default function Navbar() {
  const location = useLocation();

  const navLinks = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Security Scanner", path: "/security/verify", icon: ShieldCheck },
    { name: "Booking History", path: "/customer/history", icon: History },
    { name: "Notifications", path: "/customer/notifications", icon: Bell },
    { name: "My Profile", path: "/customer/profile", icon: User },
    { name: "Contact Us", path: "/customer/contact", icon: PhoneCall },
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-xl backdrop-blur-md bg-slate-900/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="p-2.5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 group-hover:scale-105 transition-transform">
              <Car size={24} />
            </div>
            <div>
              <span className="text-xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-indigo-300 bg-clip-text text-transparent block">
                Smart Mall Parking
              </span>
              <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider block -mt-0.5">
                ● Live Realtime System
              </span>
            </div>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-1.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/30"
                      : "text-slate-300 hover:text-white hover:bg-slate-800/80"
                  }`}
                >
                  <Icon size={16} />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </nav>

          {/* Security Mode Quick Switch Button */}
          <div className="flex items-center gap-2">
            <Link
              to="/security/verify"
              className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all active:scale-95 border border-emerald-400/20"
            >
              <ShieldCheck size={18} />
              <span className="hidden sm:inline">Security Guard Mode</span>
            </Link>
          </div>

        </div>
      </div>
    </header>
  );
}
