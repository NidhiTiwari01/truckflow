import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Truck,
  MapPin,
  Calendar,
  DollarSign,
  Package,
  Phone,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import api from '../../services/api';
import { Booking } from '../../types';
import TripTrackerMap from '../../components/map/TripTrackerMap';

export const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const fetchBooking = async () => {
    try {
      const res = await api.get(`/bookings/${id}`);
      if (res.data.success) {
        setBooking(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load booking details:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancelling(true);
    try {
      const res = await api.put(`/bookings/${id}/cancel`);
      if (res.data.success) {
        alert('Booking has been cancelled.');
        fetchBooking();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to cancel booking.');
    } finally {
      setCancelling(false);
    }
  };

  const handleSimulateTrip = async (progressPercent: number) => {
    if (!booking?.trip) return;
    try {
      await api.post(`/trips/${booking.trip.id}/simulate-step`, { progressPercent });
      fetchBooking();
    } catch (err) {
      console.error('Trip simulation error:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!booking) {
    return (
      <div className="text-center py-16 space-y-3">
        <h2 className="text-lg font-bold text-slate-800">Booking not found</h2>
        <Link to="/customer/bookings" className="text-xs text-brand-600 hover:underline">
          Return to all bookings
        </Link>
      </div>
    );
  }

  const isCancellable = ['PENDING', 'CONFIRMED', 'DRIVER_ASSIGNED'].includes(booking.status);

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/customer/bookings"
            className="p-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold text-slate-900">{booking.bookingNumber}</h1>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                  booking.status === 'DELIVERED'
                    ? 'bg-emerald-100 text-emerald-800'
                    : booking.status === 'IN_TRANSIT'
                    ? 'bg-blue-100 text-blue-800'
                    : booking.status === 'CANCELLED'
                    ? 'bg-rose-100 text-rose-800'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {booking.status.replace('_', ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Placed on {new Date(booking.createdAt).toLocaleDateString()} at{' '}
              {new Date(booking.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>

        {isCancellable && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="px-4 py-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition-colors disabled:opacity-50"
          >
            {cancelling ? 'Cancelling...' : 'Cancel Booking'}
          </button>
        )}
      </div>

      {/* Live Map Visualizer */}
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
        driverName={booking.driver?.name || 'Awaiting Driver Assignment'}
        vehicleReg={booking.vehicle?.registrationNumber || 'PENDING'}
        onSimulateStep={handleSimulateTrip}
        interactive={true}
      />

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Route Info */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-600" /> Route & Schedule
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Origin</span>
              <p className="font-bold text-slate-900">{booking.pickupLocation}</p>
              <span className="text-[11px] text-slate-500">
                Scheduled: {new Date(booking.pickupDate).toLocaleDateString()} ({booking.pickupTime})
              </span>
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Destination</span>
              <p className="font-bold text-slate-900">{booking.dropLocation}</p>
              <span className="text-[11px] text-slate-500">Distance: {booking.distance} km</span>
            </div>
          </div>
        </div>

        {/* Cargo Specs */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Package className="w-4 h-4 text-brand-600" /> Cargo Specifications
          </h3>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Category:</span>
              <span className="font-semibold text-slate-800">{booking.cargo?.cargoType}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-100">
              <span className="text-slate-500">Weight:</span>
              <span className="font-semibold text-slate-800">{booking.cargo?.weight} Tons</span>
            </div>
            <div className="py-1">
              <span className="text-slate-500 block mb-0.5">Description:</span>
              <p className="text-slate-700 bg-slate-50 p-2 rounded-lg text-[11px]">
                {booking.cargo?.description || 'No special notes'}
              </p>
            </div>
            {booking.cargo?.specialRequirements && (
              <div className="py-1">
                <span className="text-slate-500 block mb-0.5">Handling Notes:</span>
                <p className="text-slate-700 bg-amber-50 text-amber-800 p-2 rounded-lg text-[11px]">
                  {booking.cargo.specialRequirements}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Carrier & Settlement */}
        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Truck className="w-4 h-4 text-brand-600" /> Carrier & Payment
          </h3>

          <div className="space-y-3 text-xs">
            <div>
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Carrier Contact</span>
              <p className="font-bold text-slate-900">{booking.driver?.name || 'Auto-Dispatching...'}</p>
              {booking.driver?.phone && (
                <div className="flex items-center gap-1.5 text-slate-600 text-[11px] mt-0.5">
                  <Phone className="w-3 h-3 text-brand-500" />
                  <span>{booking.driver.phone}</span>
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100">
              <span className="text-[10px] text-slate-400 font-semibold block uppercase">Assigned Truck</span>
              <p className="font-bold text-slate-800">
                {booking.vehicle
                  ? `${booking.vehicle.brand} ${booking.vehicle.model} (${booking.vehicle.registrationNumber})`
                  : 'Pending Assignment'}
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-slate-400 block">Total Fare</span>
                <span className="text-base font-extrabold text-slate-900">
                  ₹{booking.totalAmount.toLocaleString()}
                </span>
              </div>

              {booking.payments && booking.payments[0] && (
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    booking.payments[0].status === 'PAID'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {booking.payments[0].status} ({booking.payments[0].paymentMethod})
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingDetailPage;
