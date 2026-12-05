import React, { useState, useEffect } from 'react';
import { PackageCheck, Filter, AlertCircle, CheckCircle2, Search, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { Booking } from '../../types';

export const BookingsAdminPage: React.FC = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchBookings = async () => {
    try {
      const res = await api.get('/admin/bookings');
      if (res.data.success) {
        setBookings(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load admin bookings:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  const handleStatusOverride = async (bookingId: string, status: string) => {
    setUpdatingId(bookingId);
    try {
      const res = await api.put(`/admin/bookings/${bookingId}/status`, { status });
      if (res.data.success) {
        fetchBookings();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = bookings.filter((b) => {
    const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
    const matchesSearch =
      b.bookingNumber.toLowerCase().includes(search.toLowerCase()) ||
      b.customer?.name?.toLowerCase().includes(search.toLowerCase()) ||
      b.pickupLocation.toLowerCase().includes(search.toLowerCase()) ||
      b.dropLocation.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-purple-600 font-bold text-xs uppercase tracking-wider mb-1">
            <PackageCheck className="w-4 h-4" />
            <span>Master Consignments</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Global Bookings Management</h1>
          <p className="text-xs text-slate-500">
            Control lifecycle states, inspect cargo declarations, and override status.
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search booking or shipper..."
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        {['All', 'PENDING', 'CONFIRMED', 'DRIVER_ASSIGNED', 'IN_TRANSIT', 'DELIVERED', 'CANCELLED'].map(
          (status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === status
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status.replace('_', ' ')}
            </button>
          )
        )}
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Booking Number</th>
                <th className="py-3 px-4">Shipper</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Carrier / Vehicle</th>
                <th className="py-3 px-4">Cargo</th>
                <th className="py-3 px-4">Total Amount</th>
                <th className="py-3 px-4">Status Override</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-brand-700">
                    <Link to={`/track?no=${b.bookingNumber}`} className="hover:underline flex items-center gap-1">
                      <span>{b.bookingNumber}</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </Link>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-900">{b.customer?.name}</span>
                    <span className="block text-[11px] text-slate-400">{b.customer?.email}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800">{b.pickupLocation}</span>
                    <span className="block text-[11px] text-slate-400">→ {b.dropLocation} ({b.distance}km)</span>
                  </td>
                  <td className="py-3.5 px-4">
                    {b.driver ? (
                      <div>
                        <span className="font-semibold text-slate-900">{b.driver.name}</span>
                        <span className="block text-[11px] text-slate-400 font-mono">
                          {b.vehicle?.registrationNumber}
                        </span>
                      </div>
                    ) : (
                      <span className="text-slate-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800">{b.cargo?.cargoType}</span>
                    <span className="block text-[11px] text-slate-400">{b.cargo?.weight}T</span>
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    ₹{b.totalAmount.toLocaleString()}
                  </td>
                  <td className="py-3.5 px-4">
                    <select
                      value={b.status}
                      disabled={updatingId === b.id}
                      onChange={(e) => handleStatusOverride(b.id, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="DRIVER_ASSIGNED">DRIVER_ASSIGNED</option>
                      <option value="IN_TRANSIT">IN_TRANSIT</option>
                      <option value="DELIVERED">DELIVERED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default BookingsAdminPage;
