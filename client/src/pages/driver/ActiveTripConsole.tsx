import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Navigation,
  CheckCircle2,
  MapPin,
  Phone,
  Package,
  Shield,
  Clock,
  ArrowLeft,
  Truck,
} from 'lucide-react';
import api from '../../services/api';
import TripTrackerMap from '../../components/map/TripTrackerMap';

export const ActiveTripConsole: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchTrip = async () => {
    try {
      const res = await api.get(`/driver/trips/${id}`);
      if (res.data.success) {
        setBooking(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load trip console:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrip();
  }, [id]);

  const handleStartTrip = async () => {
    setUpdating(true);
    try {
      await api.post(`/driver/trips/${id}/start`);
      fetchTrip();
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to start trip');
    } finally {
      setUpdating(false);
    }
  };

  const handleCompleteTrip = async () => {
    if (!window.confirm('Confirm that cargo has been inspected, unloaded, and delivered?')) return;
    setUpdating(true);
    try {
      await api.post(`/driver/trips/${id}/complete`);
      alert('Trip completed successfully! Payout credited to your earnings.');
      navigate('/driver/earnings');
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to complete trip');
    } finally {
      setUpdating(false);
    }
  };

  const handleSimulateGPS = async (progressPercent: number) => {
    if (!booking?.trip) return;
    try {
      await api.post(`/trips/${booking.trip.id}/simulate-step`, { progressPercent });
      fetchTrip();
    } catch (err) {
      console.error('Simulation error:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-slate-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-16">
        <p className="text-sm font-bold text-slate-700">Trip record not found</p>
        <Link to="/driver/trips" className="text-xs text-brand-600 hover:underline">
          Return to trip list
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/driver/trips"
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{booking.bookingNumber}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                {booking.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500">Live Driver Telemetry & Milestone Dispatch</p>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Trip Payout</span>
          <span className="text-lg font-bold text-emerald-600">
            ₹{booking.estimatedFare.toLocaleString()}
          </span>
        </div>
      </div>

      {/* Live Clean Road Atlas Map */}
      <TripTrackerMap
        pickupLocation={booking.pickupLocation}
        dropLocation={booking.dropLocation}
        pickupCoords={[booking.pickupLatitude, booking.pickupLongitude]}
        dropCoords={[booking.dropLatitude, booking.dropLongitude]}
        currentCoords={
          booking.trip ? [booking.trip.currentLatitude, booking.trip.currentLongitude] : undefined
        }
        distanceKm={booking.distance}
        status={booking.status}
        vehicleReg={booking.vehicle?.registrationNumber}
        onSimulateStep={handleSimulateGPS}
        interactive={true}
      />

      {/* Driver Milestone Action Bar (Clean Light Style) */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Current Status
          </span>
          <h3 className="text-sm font-bold text-slate-900">
            {booking.status === 'DRIVER_ASSIGNED' && 'En Route to Shipper Pickup Warehouse'}
            {booking.status === 'IN_TRANSIT' && 'Cargo Loaded — Transit on Highway'}
            {booking.status === 'DELIVERED' && 'Delivered & Completed'}
          </h3>
          <p className="text-xs text-slate-500">
            Keep GPS updated for shipper tracking accuracy.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {booking.status === 'DRIVER_ASSIGNED' && (
            <button
              onClick={handleStartTrip}
              disabled={updating}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center gap-2 transition-colors"
            >
              <Navigation className="w-4 h-4" />
              <span>{updating ? 'Starting...' : 'Start Transit Now'}</span>
            </button>
          )}

          {booking.status === 'IN_TRANSIT' && (
            <button
              onClick={handleCompleteTrip}
              disabled={updating}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm flex items-center gap-2 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{updating ? 'Finalizing...' : 'Complete Delivery'}</span>
            </button>
          )}

          {booking.status === 'DELIVERED' && (
            <span className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-800 font-semibold text-xs border border-emerald-200">
              ✓ Consignment Delivered
            </span>
          )}
        </div>
      </div>

      {/* Shipper & Consignment Details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 text-xs">
          <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <Package className="w-4 h-4 text-brand-600" /> Cargo & Consignment Note
          </h4>
          <div className="space-y-1.5 text-slate-700">
            <p>
              <strong>Nature:</strong> {booking.cargo?.cargoType}
            </p>
            <p>
              <strong>Weight:</strong> {booking.cargo?.weight} Tons
            </p>
            <p>
              <strong>Description:</strong> {booking.cargo?.description || 'Standard load'}
            </p>
            {booking.cargo?.specialRequirements && (
              <p className="p-2 rounded bg-amber-50 text-amber-900 border border-amber-200">
                <strong>Handling Note:</strong> {booking.cargo.specialRequirements}
              </p>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 text-xs">
          <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
            <Phone className="w-4 h-4 text-brand-600" /> Shipper Contact
          </h4>
          <div className="space-y-1.5 text-slate-700">
            <p>
              <strong>Shipper:</strong> {booking.customer?.name}
            </p>
            <p className="flex items-center gap-1 text-brand-600 font-bold">
              <Phone className="w-3.5 h-3.5" /> {booking.customer?.phone}
            </p>
            <p className="text-slate-500 pt-2 border-t border-slate-100">
              Call upon arrival at gate for warehouse bay clearance.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveTripConsole;
