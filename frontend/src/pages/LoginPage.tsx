import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Car, ShieldCheck, User, LayoutDashboard, Lock, Mail, ArrowRight } from 'lucide-react';
import axios from 'axios';
import { Role } from '../types';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<Role>('CUSTOMER');
  const [email, setEmail] = useState('customer@gmail.com');
  const [password, setPassword] = useState('customer123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRoleTabChange = (role: Role) => {
    setActiveTab(role);
    setError(null);
    if (role === 'CUSTOMER') {
      setEmail('customer@gmail.com');
      setPassword('customer123');
    } else if (role === 'SECURITY') {
      setEmail('security@mallparking.com');
      setPassword('security123');
    } else if (role === 'ADMIN') {
      setEmail('admin@mallparking.com');
      setPassword('admin123');
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post('/api/login', { email, password });
      if (response.data.success) {
        const { token, user } = response.data;
        login(token, user);

        // Redirect based on role
        if (user.role === 'ADMIN') {
          navigate('/admin');
        } else if (user.role === 'SECURITY') {
          navigate('/security');
        } else {
          navigate('/customer');
        }
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed. Please verify your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md glass-panel rounded-3xl p-6 sm:p-8 border border-slate-700 shadow-2xl relative overflow-hidden">
        {/* Background Decorative Element */}
        <div className="absolute -top-20 -left-20 w-40 h-40 bg-brand-500/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="inline-flex p-3 rounded-2xl bg-gradient-to-tr from-brand-600 to-brand-400 text-white shadow-xl shadow-brand-500/20 mb-3">
            <Car className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-extrabold text-white tracking-tight">Smart Mall Parking</h2>
          <p className="text-xs text-slate-400 mt-1">Sign in to access your role-based portal</p>
        </div>

        {/* Role Tab Selector */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-900/90 rounded-2xl border border-slate-800 mb-6 text-xs font-semibold">
          {[
            { role: 'CUSTOMER', label: 'Customer', icon: <User className="w-3.5 h-3.5" /> },
            { role: 'SECURITY', label: 'Security', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            { role: 'ADMIN', label: 'Admin', icon: <LayoutDashboard className="w-3.5 h-3.5" /> }
          ].map(tab => (
            <button
              key={tab.role}
              type="button"
              onClick={() => handleRoleTabChange(tab.role as Role)}
              className={`py-2 px-3 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === tab.role
                  ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-brand-400 focus:ring-1 focus:ring-brand-400 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold shadow-lg shadow-brand-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] text-sm flex items-center justify-center gap-2 mt-2"
          >
            {loading ? (
              <span>Signing In...</span>
            ) : (
              <>
                <span>Sign In to {activeTab} Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo Helper Box */}
        <div className="mt-6 p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-center text-xs text-slate-400">
          <span className="font-semibold text-brand-400">Quick Demo Credentials:</span>
          <div className="mt-1 font-mono text-[11px] text-slate-300">
            {activeTab === 'CUSTOMER' && 'customer@gmail.com / customer123'}
            {activeTab === 'SECURITY' && 'security@mallparking.com / security123'}
            {activeTab === 'ADMIN' && 'admin@mallparking.com / admin123'}
          </div>
        </div>

        {/* Registration Footer */}
        <div className="mt-6 text-center text-xs text-slate-400">
          Don't have a customer account?{' '}
          <Link to="/register" className="text-brand-400 font-semibold hover:underline">
            Register as Customer
          </Link>
        </div>
      </div>
    </div>
  );
};
