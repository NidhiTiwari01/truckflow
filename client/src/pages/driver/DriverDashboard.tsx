import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Truck,
  DollarSign,
  Star,
  Clock,
  Radio,
  Navigation,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';

export const DriverDashboard: React.FC = () => {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await api.get('/driver/dashboard');
      if (res.data.success) {
        setDashboardData(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load driver dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleToggleAvailability = async (newStatus: 'AVAILABLE' | 'OFFLINE') => {
    setUpdatingStatus(true);
    try {
      await api.put('/driver/availability', { availabilityStatus: newStatus });
      fetchDashboard();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-slate-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const stats = dashboardData?.stats || {
    totalEarnings: 0,
    todayEarnings: 0,
    totalTrips: 0,
    rating: 5.0,
    availabilityStatus: 'OFFLINE',
    verificationStatus: 'PENDING',
    vehiclesCount: 0,
    pendingRequestsCount: 0,
  };

  const isVerified = stats.verificationStatus === 'VERIFIED';
  const isOnline = stats.availabilityStatus === 'AVAILABLE';
  const activeTrip = dashboardData?.activeTrip;

  return (
    <div className="space-y-6">
      {/* Top Status & Verification Banner */}
      {!isVerified ? (
        <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs">Account Verification in Progress</h4>
              <p className="text-xs text-amber-700">
                Your commercial driver license documents are being reviewed by compliance. You will receive dispatch orders once approved.
              </p>
            </div>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-bold text-[10px] uppercase tracking-wide border border-amber-300">
            Pending Review
          </span>
        </div>
      ) : (
        <div className="p-4 rounded-xl bg-white border border-slate-200 text-slate-900 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-slate-900">Verified Driver Partner</h4>
              <p className="text-xs text-slate-500">
                Your profile & compliance documents are in good standing. Ready for automatic load dispatch.
              </p>
            </div>
          </div>

          {/* Duty Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">Duty Status:</span>
            <button
              onClick={() => handleToggleAvailability(isOnline ? 'OFFLINE' : 'AVAILABLE')}
              disabled={updatingStatus}
              className={`px-3 py-1.5 rounded-lg font-semibold text-xs flex items-center gap-1.5 transition-colors shadow-sm ${
                isOnline
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-200 hover:bg-slate-300 text-slate-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-white' : 'bg-slate-500'}`}></span>
              <span>{isOnline ? 'Online (Accepting Loads)' : 'Offline'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Today's Earnings</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">
            ₹{stats.todayEarnings.toLocaleString()}
          </div>
          <span className="text-[11px] text-slate-400">Total: ₹{stats.totalEarnings.toLocaleString()}</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Completed Trips</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats.totalTrips}</div>
          <span className="text-[11px] text-emerald-600 font-medium">100% On-time index</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Rating</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <Star className="w-4 h-4 fill-amber-500" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats.rating.toFixed(1)} ★</div>
          <span className="text-[11px] text-slate-400">From shipper reviews</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-500 text-xs font-semibold">
            <span>Incoming Loads</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center">
              <Truck className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-900">{stats.pendingRequestsCount}</div>
          <Link
            to="/driver/requests"
            className="text-[11px] text-brand-600 font-semibold hover:underline block"
          >
            Review requests →
          </Link>
        </div>
      </div>

      {/* Active Trip Banner Card (Clean Light Style) */}
      {activeTrip ? (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
              <h3 className="font-bold text-xs uppercase tracking-wider text-slate-900">
                Active Consignment in Transit
              </h3>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200">
              {activeTrip.status.replace('_', ' ')}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Pickup Warehouse</span>
              <p className="font-semibold text-slate-900">{activeTrip.pickupLocation}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Destination Address</span>
              <p className="font-semibold text-slate-900">{activeTrip.dropLocation}</p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] text-slate-400 uppercase font-semibold">Guaranteed Payout</span>
              <p className="text-lg font-bold text-emerald-600">
                ₹{activeTrip.estimatedFare.toLocaleString()}
              </p>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end">
            <Link
              to={`/driver/trips/${activeTrip.id}`}
              className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs flex items-center gap-2 transition-colors shadow-sm"
            >
              <Navigation className="w-4 h-4" />
              <span>Open Trip Console</span>
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs text-slate-900">No Active Trip Running</h4>
              <p className="text-xs text-slate-500">
                You are currently idle. Check incoming dispatch requests to claim loads in your area.
              </p>
            </div>
          </div>

          <Link
            to="/driver/requests"
            className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors shrink-0 shadow-sm"
          >
            View Available Requests ({stats.pendingRequestsCount})
          </Link>
        </div>
      )}
    </div>
  );
};

export default DriverDashboard;
