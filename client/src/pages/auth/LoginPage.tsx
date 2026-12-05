import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, Lock, Mail, ArrowRight, ShieldCheck, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { login, quickDemoLogin } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await login(email, password);
      const targetUser = JSON.parse(localStorage.getItem('tf_user') || '{}');
      if (targetUser.role === 'ADMIN') navigate('/admin');
      else if (targetUser.role === 'DRIVER') navigate('/driver');
      else navigate('/customer');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoClick = async (demoRole: 'ADMIN' | 'DRIVER' | 'CUSTOMER' | 'PENDING_DRIVER') => {
    setError(null);
    setSubmitting(true);
    try {
      await quickDemoLogin(demoRole);
      if (demoRole === 'ADMIN') navigate('/admin');
      else if (demoRole === 'DRIVER' || demoRole === 'PENDING_DRIVER') navigate('/driver');
      else navigate('/customer');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 group mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-sm">
            <Truck className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl text-slate-900">
            Truck<span className="text-brand-600">Flow</span>
          </span>
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Sign in to your account</h2>
        <p className="mt-1 text-xs text-slate-500">
          Or{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700 underline">
            register a new customer or driver profile
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        {/* Fast 1-Click Demo Bar (Clean Light Style) */}
        <div className="mb-4 bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <span className="text-xs font-bold text-slate-700 block uppercase tracking-wide mb-2">
            1-Click Demo Accounts:
          </span>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
            <button
              type="button"
              onClick={() => handleDemoClick('CUSTOMER')}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-left transition-colors"
            >
              <span className="block font-bold">Shipper / Customer</span>
              <span className="block text-[11px] text-slate-500 font-normal">john.customer@example.com</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('DRIVER')}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-left transition-colors"
            >
              <span className="block font-bold">Verified Driver (4.9★)</span>
              <span className="block text-[11px] text-slate-500 font-normal">rajesh.kumar@truckflow.com</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('ADMIN')}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-left transition-colors"
            >
              <span className="block font-bold">Administrator</span>
              <span className="block text-[11px] text-slate-500 font-normal">admin@truckflow.com</span>
            </button>
            <button
              type="button"
              onClick={() => handleDemoClick('PENDING_DRIVER')}
              className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-left transition-colors"
            >
              <span className="block font-bold">Pending Driver</span>
              <span className="block text-[11px] text-slate-500 font-normal">vikram.sharma@truckflow.com</span>
            </button>
          </div>
        </div>

        {/* Regular Login Form */}
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl sm:px-10 border border-slate-200">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  required
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-600"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 mt-2"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-slate-100 text-center">
            <Link to="/" className="text-xs text-slate-500 hover:text-slate-700">
              ← Return to homepage
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
