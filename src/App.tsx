import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";
import SecurityScanner from "./pages/SecurityScanner";
import CustomerQR from "./pages/CustomerQR";
import BookingHistory from "./pages/BookingHistory";
import UserProfile from "./pages/UserProfile";
import Notifications from "./pages/Notifications";
import ContactUs from "./pages/ContactUs";

export default function App() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/customer/dashboard" element={<Dashboard />} />
          <Route path="/security/verify" element={<SecurityScanner />} />
          <Route path="/customer/qr" element={<CustomerQR />} />
          <Route path="/customer/history" element={<BookingHistory />} />
          <Route path="/customer/profile" element={<UserProfile />} />
          <Route path="/customer/notifications" element={<Notifications />} />
          <Route path="/customer/contact" element={<ContactUs />} />
        </Routes>
      </main>
    </div>
  );
}
