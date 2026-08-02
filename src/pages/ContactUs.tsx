import { Phone, Mail, MapPin, Clock, MessageSquare, Send } from "lucide-react";
import { useState } from "react";

export default function ContactUs() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 3000);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 sm:p-6 lg:p-8 font-sans">
      <div className="max-w-5xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-6 sm:p-8 rounded-3xl shadow-xl flex items-center gap-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-emerald-500 to-teal-500" />
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Phone size={28} />
          </div>
          <div>
            <h1 className="text-3xl font-extrabold text-white tracking-tight">
              Contact Us
            </h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Smart Mall Parking Support Team • 24/7 Gate & Security Helpdesk
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Contact Details */}
          <div className="space-y-4">
            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <Phone size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Helpline Phone</h3>
                <p className="text-sm text-slate-300 mt-0.5">+91 1800-425-9090</p>
                <p className="text-xs text-slate-500">Toll-Free 24/7</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Mail size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Email Support</h3>
                <p className="text-sm text-slate-300 mt-0.5">support@smartmallparking.com</p>
                <p className="text-xs text-slate-500">Response within 1 hour</p>
              </div>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 p-5 rounded-2xl flex items-start gap-4">
              <div className="p-3 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                <MapPin size={20} />
              </div>
              <div>
                <h3 className="font-bold text-white text-sm">Mall Location</h3>
                <p className="text-sm text-slate-300 mt-0.5">Grand Mall, Gate #4 Security Desk</p>
                <p className="text-xs text-slate-500">Ground Level Parking Entrance</p>
              </div>
            </div>
          </div>

          {/* Send Message Form */}
          <div className="lg:col-span-2 bg-slate-900/60 border border-slate-800 p-6 sm:p-8 rounded-3xl space-y-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <MessageSquare className="text-indigo-400" size={20} />
              Send Us a Message
            </h2>

            {submitted ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 p-6 rounded-2xl text-center text-emerald-400 font-bold">
                ✓ Message sent successfully! Our team will contact you shortly.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Your Name</label>
                    <input
                      required
                      placeholder="Kaviya"
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Vehicle Number</label>
                    <input
                      required
                      placeholder="TN39AB1234"
                      className="w-full bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-sm text-white uppercase placeholder-slate-500 outline-none focus:border-indigo-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Message / Issue</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Type your message or inquiry..."
                    className="w-full bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-sm text-white placeholder-slate-500 outline-none focus:border-indigo-500"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-indigo-600/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                >
                  <Send size={18} />
                  <span>Submit Message</span>
                </button>
              </form>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
