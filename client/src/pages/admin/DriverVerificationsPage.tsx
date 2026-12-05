import React, { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Clock, Truck, FileText, AlertCircle } from 'lucide-react';
import api from '../../services/api';

export const DriverVerificationsPage: React.FC = () => {
  const [pendingDrivers, setPendingDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const fetchPending = async () => {
    try {
      const res = await api.get('/admin/drivers/pending');
      if (res.data.success) {
        setPendingDrivers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load pending drivers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPending();
  }, []);

  const handleVerify = async (id: string, status: 'VERIFIED' | 'REJECTED') => {
    let reason: string | undefined = undefined;
    if (status === 'REJECTED') {
      const input = prompt('Please enter reason for rejection (will be sent to driver):');
      if (!input) return;
      reason = input;
    }

    setProcessingId(id);
    try {
      const res = await api.put(`/admin/drivers/${id}/verify`, { status, reason });
      if (res.data.success) {
        alert(`Driver application ${status.toLowerCase()} successfully.`);
        fetchPending();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Verification update failed.');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-brand-600 font-bold text-xs uppercase tracking-wider mb-1">
          <ShieldCheck className="w-4 h-4" />
          <span>Compliance Operations</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900">Driver Verification Queue</h1>
        <p className="text-xs text-slate-500">
          Review commercial driver licenses and RTO documents before onboarding to the dispatch pool.
        </p>
      </div>

      {pendingDrivers.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400 space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
          <h3 className="text-sm font-bold text-slate-800">Compliance Queue is Clear</h3>
          <p>No driver profiles are currently awaiting verification.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pendingDrivers.map((dp) => (
            <div
              key={dp.id}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <img
                      src={
                        dp.user.avatar ||
                        'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
                      }
                      alt={dp.user.name}
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-slate-200"
                    />
                    <div>
                      <h3 className="font-bold text-sm text-slate-900">{dp.user.name}</h3>
                      <p className="text-xs text-slate-500">{dp.user.email}</p>
                      <p className="text-xs text-slate-500">{dp.user.phone}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    PENDING APPROVAL
                  </span>
                </div>

                <div className="mt-4 space-y-2.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Commercial License:</span>
                    <span className="font-mono font-bold text-slate-900">{dp.licenseNumber}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">License Expiry Date:</span>
                    <span className="font-semibold text-slate-800">
                      {new Date(dp.licenseExpiry).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Commercial Experience:</span>
                    <span className="font-semibold text-slate-800">{dp.experience} Years</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Attached Vehicles:</span>
                    <span className="font-semibold text-slate-800">
                      {dp.user.vehicles?.length || 0} Registered
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center gap-3">
                <button
                  onClick={() => handleVerify(dp.id, 'REJECTED')}
                  disabled={processingId === dp.id}
                  className="flex-1 py-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs transition-colors"
                >
                  Reject
                </button>
                <button
                  onClick={() => handleVerify(dp.id, 'VERIFIED')}
                  disabled={processingId === dp.id}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-500/20 transition-transform hover:scale-105"
                >
                  {processingId === dp.id ? 'Approving...' : 'Approve Partner'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default DriverVerificationsPage;
