import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, ArrowUpRight, CheckCircle2, Truck } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import api from '../../services/api';

export const DriverEarningsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEarnings = async () => {
      try {
        const res = await api.get('/driver/earnings');
        if (res.data.success) {
          setData(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load driver earnings:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEarnings();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const chartData = data?.dailyEarnings || [];
  const trips = data?.trips || [];
  const totalEarnings = data?.totalEarnings || 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs uppercase tracking-wider mb-1">
          <DollarSign className="w-4 h-4" />
          <span>Settlement Portal</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900">Driver Earnings & Payouts</h1>
        <p className="text-xs text-slate-500">
          Weekly settlement ledger and direct payout history.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Net Payout</span>
          <div className="text-2xl font-black text-slate-900">₹{totalEarnings.toLocaleString()}</div>
          <span className="text-[11px] text-emerald-600 font-medium">100% direct bank credit</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400">Completed Deliveries</span>
          <div className="text-2xl font-black text-slate-900">{trips.length}</div>
          <span className="text-[11px] text-slate-400">Verified consignments</span>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400">Next Automatic Settlement</span>
          <div className="text-2xl font-black text-brand-600">Monday 09:00 AM</div>
          <span className="text-[11px] text-slate-400">Direct to registered UPI / Bank</span>
        </div>
      </div>

      {/* Earnings Trend Bar Chart */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-sm text-slate-900 mb-4">Last 7 Days Revenue Trend</h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} tickLine={false} />
              <YAxis
                tick={{ fontSize: 11, fill: '#64748b' }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(val) => `₹${val}`}
              />
              <Tooltip
                formatter={(val: any) => [`₹${val}`, 'Earnings']}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="amount" fill="#10B981" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Completed Trip Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <h3 className="font-bold text-sm text-slate-900 mb-4">Completed Consignment Ledger</h3>
        {trips.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400">
            No completed trips on record yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Booking Number</th>
                  <th className="py-3 px-4">Route</th>
                  <th className="py-3 px-4">Cargo Nature</th>
                  <th className="py-3 px-4">Distance</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4 text-right">Net Payout</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {trips.map((t: any) => (
                  <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                      {t.bookingNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      {t.pickupLocation} → {t.dropLocation}
                    </td>
                    <td className="py-3.5 px-4">{t.cargo?.cargoType}</td>
                    <td className="py-3.5 px-4">{t.distance} km</td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-emerald-600">
                      ₹{t.estimatedFare.toLocaleString()}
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

export default DriverEarningsPage;
