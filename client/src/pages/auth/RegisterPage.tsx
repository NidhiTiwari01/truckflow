import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Truck, Building, ArrowRight, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export const RegisterPage: React.FC = () => {
  const [role, setRole] = useState<'CUSTOMER' | 'DRIVER'>('CUSTOMER');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  // Customer specific
  const [businessName, setBusinessName] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  // Driver specific
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseExpiry, setLicenseExpiry] = useState('2028-12-31');
  const [experience, setExperience] = useState(3);

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const payload: any = {
        name,
        email,
        phone,
        password,
        role,
      };

      if (role === 'CUSTOMER') {
        payload.businessName = businessName;
        payload.city = city;
        payload.address = address;
      } else {
        payload.licenseNumber = licenseNumber;
        payload.licenseExpiry = licenseExpiry;
        payload.experience = Number(experience);
      }

      await register(payload);

      if (role === 'DRIVER') {
        navigate('/driver');
      } else {
        navigate('/customer');
      }
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
          (err.response?.data?.errors
            ? err.response.data.errors.map((e: any) => e.message).join(', ')
            : 'Registration failed')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-lg text-center">
        <Link to="/" className="inline-flex items-center gap-2 group mb-4">
          <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center text-white shadow-sm">
            <Truck className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-xl text-slate-900">
            Truck<span className="text-brand-600">Flow</span>
          </span>
        </Link>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Create your account</h2>
        <p className="mt-1 text-xs text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700 underline">
            Sign in to your account
          </Link>
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-lg">
        {/* Role Segmented Switcher */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-white border border-slate-200 rounded-xl mb-4 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setRole('CUSTOMER')}
            className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-colors ${
              role === 'CUSTOMER'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Building className="w-4 h-4" />
            <span>Shipper / Customer</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('DRIVER')}
            className={`py-2 rounded-lg flex items-center justify-center gap-2 transition-colors ${
              role === 'DRIVER'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Driver / Truck Owner</span>
          </button>
        </div>

        {/* Registration Form Card */}
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl sm:px-10 border border-slate-200">
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-3.5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rajesh Verma"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 9876543210"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="rajesh@company.com"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                />
              </div>
            </div>

            {role === 'CUSTOMER' ? (
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">
                  Shipper Details
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">Company Name</label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Apex Trading Corp"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">City</label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="New Delhi"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 mb-1">Warehouse Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Plot 44, Okhla Phase III"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <span className="text-xs font-bold text-slate-700 block">
                  Commercial License Verification
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-600 mb-1">RTO License Number</label>
                    <input
                      type="text"
                      value={licenseNumber}
                      onChange={(e) => setLicenseNumber(e.target.value)}
                      placeholder="DL-042023001928"
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 font-mono focus:ring-1 focus:ring-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">License Expiry</label>
                    <input
                      type="date"
                      value={licenseExpiry}
                      onChange={(e) => setLicenseExpiry(e.target.value)}
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-600 mb-1">Experience (Years)</label>
                    <input
                      type="number"
                      min="1"
                      max="40"
                      value={experience}
                      onChange={(e) => setExperience(parseInt(e.target.value) || 1)}
                      required
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 focus:ring-1 focus:ring-brand-600 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 mt-4"
            >
              {submitting ? 'Registering...' : `Register as ${role === 'CUSTOMER' ? 'Shipper' : 'Driver'}`}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
