import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Navigation, MapPin, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import { Booking } from '../../types';

export const DriverTripsPage: React.FC = () => {
  const [trips, setTrips] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const res = await api.get('/driver/trips');
        if (res.data.success) {
          setTrips(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load trips:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  const filtered = trips.filter((t) => {
    return statusFilter === 'All' || t.status === statusFilter;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider mb-1">
            <Navigation className="w-4 h-4" />
            <span>Driver Logbook</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Assigned Trips & Telemetry</h1>
          <p className="text-xs text-slate-500">
            Access active telemetry console, update delivery milestones, and review completed logs.
          </p>
        </div>

        {/* Status Filters */}
        <div className="flex gap-2">
          {['All', 'DRIVER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === st
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Trips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((trip) => (
          <div
            key={trip.id}
            className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="font-mono font-bold text-xs text-slate-900">
                  {trip.bookingNumber}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                    trip.status === 'DELIVERED'
                      ? 'bg-emerald-100 text-emerald-800'
                      : trip.status === 'IN_TRANSIT'
                      ? 'bg-blue-100 text-blue-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {trip.status.replace('_', ' ')}
                </span>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                    Origin Warehouse
                  </span>
                  <p className="font-bold text-slate-900">{trip.pickupLocation}</p>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                    Destination
                  </span>
                  <p className="font-bold text-slate-900">{trip.dropLocation}</p>
                </div>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-slate-500">Distance: {trip.distance} km</span>
                  <span className="text-sm font-black text-emerald-600">
                    ₹{trip.estimatedFare.toLocaleString()} Net
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <Link
                to={`/driver/trips/${trip.id}`}
                className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <span>Open Telemetry Console</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default DriverTripsPage;
