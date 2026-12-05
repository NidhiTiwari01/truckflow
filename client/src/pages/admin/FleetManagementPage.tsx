import React, { useState, useEffect } from 'react';
import { Truck, Filter, Shield, AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';
import api from '../../services/api';
import { Vehicle } from '../../types';

export const FleetManagementPage: React.FC = () => {
  const [fleet, setFleet] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const fetchFleet = async () => {
    try {
      const res = await api.get('/admin/fleet');
      if (res.data.success) {
        setFleet(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load fleet:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFleet();
  }, []);

  const handleUpdateStatus = async (vehicleId: string, newStatus: string) => {
    setUpdatingId(vehicleId);
    try {
      const res = await api.put(`/admin/fleet/${vehicleId}/status`, { status: newStatus });
      if (res.data.success) {
        fetchFleet();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to update vehicle status');
    } finally {
      setUpdatingId(null);
    }
  };

  const filteredFleet =
    statusFilter === 'All' ? fleet : fleet.filter((v) => v.status === statusFilter);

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
            <Truck className="w-4 h-4" />
            <span>Fleet Operations</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900">Platform Fleet Oversight</h1>
          <p className="text-xs text-slate-500">
            Monitor all registered commercial haulers, maintenance schedules, and active loads.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Filter:</span>
          {['All', 'AVAILABLE', 'ON_TRIP', 'MAINTENANCE'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                statusFilter === status
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Fleet Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Registration</th>
                <th className="py-3 px-4">Vehicle Model</th>
                <th className="py-3 px-4">Category & Cap</th>
                <th className="py-3 px-4">Owner / Carrier</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
              {filteredFleet.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    {v.registrationNumber}
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-900">
                      {v.brand} {v.model}
                    </span>
                    <span className="block text-[11px] text-slate-400">Year {v.manufacturingYear}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-800">{v.vehicleType}</span>
                    <span className="block text-[11px] text-slate-400">{v.capacity} Tons max</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="font-semibold text-slate-900">{v.owner?.name}</span>
                    <span className="block text-[11px] text-slate-400">{v.owner?.phone}</span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        v.status === 'AVAILABLE'
                          ? 'bg-emerald-100 text-emerald-800'
                          : v.status === 'ON_TRIP'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <select
                      value={v.status}
                      disabled={updatingId === v.id}
                      onChange={(e) => handleUpdateStatus(v.id, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white"
                    >
                      <option value="AVAILABLE">AVAILABLE</option>
                      <option value="ON_TRIP">ON_TRIP</option>
                      <option value="MAINTENANCE">MAINTENANCE</option>
                      <option value="INACTIVE">INACTIVE</option>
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

export default FleetManagementPage;
