import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../services/api';
import { Store, UserCheck, Shield, ShoppingCart, Lock, ArrowRight } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('admin@store.com');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await authApi.login(email, password);
      login(res.user, res.token);
    } catch (err: any) {
      setError(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickRoleLogin = async (roleEmail: string) => {
    setEmail(roleEmail);
    setPassword('admin123');
    setLoading(true);
    try {
      const res = await authApi.login(roleEmail, 'admin123');
      login(res.user, res.token);
    } catch (err: any) {
      setError(err.message || 'Quick login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Brand */}
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 to-emerald-500 mx-auto flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
            <Store className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold text-slate-100 tracking-tight">
            SUPERMART POS & INVENTORY
          </h1>
          <p className="text-xs text-slate-400">
            Department Store Billing, Stock Management & WhatsApp Automation
          </p>
        </div>

        {/* Quick Demo Login Cards */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <button
            type="button"
            onClick={() => handleQuickRoleLogin('admin@store.com')}
            className="p-3 bg-slate-900 border border-slate-800 hover:border-indigo-500 rounded-2xl text-center space-y-1 transition-all group"
          >
            <Shield className="w-5 h-5 text-indigo-400 mx-auto group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-slate-200 block">Admin</span>
            <span className="text-[10px] text-slate-500 block">Full Access</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickRoleLogin('cashier@store.com')}
            className="p-3 bg-slate-900 border border-slate-800 hover:border-emerald-500 rounded-2xl text-center space-y-1 transition-all group"
          >
            <ShoppingCart className="w-5 h-5 text-emerald-400 mx-auto group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-slate-200 block">Cashier</span>
            <span className="text-[10px] text-slate-500 block">POS Counter</span>
          </button>

          <button
            type="button"
            onClick={() => handleQuickRoleLogin('owner@store.com')}
            className="p-3 bg-slate-900 border border-slate-800 hover:border-purple-500 rounded-2xl text-center space-y-1 transition-all group"
          >
            <UserCheck className="w-5 h-5 text-purple-400 mx-auto group-hover:scale-110 transition-transform" />
            <span className="font-semibold text-slate-200 block">Store Owner</span>
            <span className="text-[10px] text-slate-500 block">WhatsApp Alerts</span>
          </button>
        </div>

        {/* Login Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
            >
              <span>{loading ? 'Authenticating...' : 'Sign In to POS System'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
