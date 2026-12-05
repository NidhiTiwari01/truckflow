import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Inbox,
  MapPin,
  Package,
  Clock,
  DollarSign,
  CheckCircle,
  XCircle,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import api from '../../services/api';
import { Booking } from '../../types';

export const IncomingRequestsPage: React.FC = () => {
  const [requests, setRequests] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchRequests = async () => {
    try {
      const res = await api.get('/driver/requests');
      if (res.data.success) {
        setRequests(res.data.data);
      }
    } catch (err: any) {
      console.error('Failed to load requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAccept = async (id: string) => {
    setProcessingId(id);
    try {
      const res = await api.post(`/driver/bookings/${id}/accept`);
      if (res.data.success) {
        alert('Booking accepted! Opening trip console...');
        navigate(`/driver/trips/${id}`);
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to accept booking');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (id: string) => {
    setProcessingId(id);
    try {
      await api.post(`/driver/bookings/${id}/reject`);
      fetchRequests();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to reject booking');
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider mb-1">
          <Inbox className="w-4 h-4" />
          <span>Dispatch Board</span>
        </div>
        <h1 className="text-2xl font-black text-slate-900">Incoming Cargo Requests</h1>
        <p className="text-xs text-slate-500">
          Real-time shipper requests available for immediate pickup in your service radius.
        </p>
      </div>

      {requests.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-xs text-slate-400 space-y-2">
          <Inbox className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="font-bold text-slate-700 text-sm">No Pending Loads Available</p>
          <p>All current consignments have been dispatched. Check back soon for new shipper requests.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {requests.map((req) => (
            <div
              key={req.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-mono font-bold text-xs text-slate-900">
                    {req.bookingNumber}
                  </span>
                  <span className="text-sm font-black text-emerald-600">
                    ₹{req.estimatedFare.toLocaleString()} Payout
                  </span>
                </div>

                <div className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                      Pickup Point
                    </span>
                    <p className="font-bold text-slate-800">{req.pickupLocation}</p>
                    <span className="text-[11px] text-slate-500">
                      Date: {new Date(req.pickupDate).toLocaleDateString()} at {req.pickupTime}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 font-semibold block uppercase">
                      Drop Destination
                    </span>
                    <p className="font-bold text-slate-800">{req.dropLocation}</p>
                    <span className="text-[11px] text-slate-500">Distance: {req.distance} km</span>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <span className="text-slate-500">Cargo:</span>{' '}
                      <strong className="text-slate-800">{req.cargo?.cargoType}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Weight:</span>{' '}
                      <strong className="text-slate-800">{req.cargo?.weight}T</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => handleReject(req.id)}
                  disabled={processingId === req.id}
                  className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-bold text-xs transition-colors"
                >
                  Decline
                </button>
                <button
                  onClick={() => handleAccept(req.id)}
                  disabled={processingId === req.id}
                  className="flex-1 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-bold text-xs shadow-md shadow-brand-500/30 transition-transform hover:scale-105"
                >
                  {processingId === req.id ? 'Accepting...' : 'Accept Load'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default IncomingRequestsPage;
