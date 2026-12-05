import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { PackageCheck, PlusCircle, Search, ChevronRight } from 'lucide-react';
import api from '../../services/api';
import { Booking } from '../../types';

export const MyBookingsPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchBookings = async () => {
      try {
        const res = await api.get('/bookings/my');
        if (res.data.success) {
          setBookings(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load my bookings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchBookings();
  }, []);

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesSearch =
      b.bookingNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.pickupLocation.toLowerCase().includes(search.toLowerCase()) ||
      b.dropLocation.toLowerCase().includes(search.toLowerCase()) ||
      (b.cargo?.cargoType && b.cargo.cargoType.toLowerCase().includes(search.toLowerCase()));
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-brand-600 font-bold text-xs uppercase tracking-wider mb-1">
            <PackageCheck className="w-4 h-4" />
            <span>Consignment History</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">My Bookings & Deliveries</h1>
          <p className="text-xs text-slate-500">
            View consignment lifecycles, live tracking, and downloadable tax receipts.
          </p>
        </div>

        <Link
          to="/customer/book"
          className="px-4 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/20 flex items-center gap-1.5 transition-transform hover:scale-105"
        >
          <PlusCircle className="w-4 h-4" />
          <span>Book New Load</span>
        </Link>
      </div>

      {/* Filter Tabs & Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          {['All', 'CONFIRMED', 'DRIVER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map((st) => (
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

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking ref, route..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-400">
            No bookings found matching criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Booking Number</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Cargo & Weight</th>
                  <th className="py-3 px-4">Assigned Carrier</th>
                  <th className="py-3 px-4">Total Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {filtered.map((b) => (
                  <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-brand-700">
                      {b.bookingNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-900">{b.pickupLocation}</span>
                      <span className="block text-[11px] text-slate-400">
                        → {b.dropLocation} ({b.distance}km)
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-semibold text-slate-800">{b.cargo?.cargoType}</span>
                      <span className="block text-[11px] text-slate-400">{b.cargo?.weight}T</span>
                    </td>
                    <td className="py-3.5 px-4">
                      {b.driver ? (
                        <div>
                          <span className="font-semibold text-slate-900">{b.driver.name}</span>
                          <span className="block text-[11px] text-slate-400">
                            {b.vehicle?.registrationNumber}
                          </span>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">Dispatched Soon</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">
                      ₹{b.totalAmount.toLocaleString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'DELIVERED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'IN_TRANSIT'
                            ? 'bg-blue-100 text-blue-800'
                            : b.status === 'CANCELLED'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <Link
                        to={`/customer/bookings/${b.id}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-800"
                      >
                        <span>Tracking</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookingsPage;
