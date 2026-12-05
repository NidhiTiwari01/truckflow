import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Package, Shield, CheckCircle, Clock, Truck, AlertCircle } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import TripTrackerMap from '../../components/map/TripTrackerMap';
import api from '../../services/api';

export const TrackTripPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [bookingNumber, setBookingNumber] = useState(
    searchParams.get('no') || 'TF-2026-000124'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingData, setBookingData] = useState<any>(null);

  const fetchTracking = async (num: string) => {
    if (!num.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const res = await api.get(`/bookings/track/${num.trim()}`);
      if (res.data.success) {
        setBookingData(res.data.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'No booking found matching this reference number.');
      setBookingData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bookingNumber) {
      fetchTracking(bookingNumber);
    }
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(bookingNumber);
  };

  const sampleBookings = ['TF-2026-000124', 'TF-2026-000125', 'TF-2026-000126'];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        {/* Search Header */}
        <div className="max-w-2xl mx-auto text-center mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Real-Time Shipment Tracking
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Enter your TruckFlow Booking ID (e.g. TF-2026-000124) for live telemetry and delivery milestones.
          </p>

          <form onSubmit={handleSearch} className="mt-5 flex items-center gap-2 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={bookingNumber}
                onChange={(e) => setBookingNumber(e.target.value)}
                placeholder="TF-2026-000124"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-transform hover:scale-105"
            >
              {loading ? 'Locating...' : 'Track'}
            </button>
          </form>

          {/* Quick Click Sample IDs */}
          <div className="mt-3 flex items-center justify-center gap-2 text-[11px] text-slate-500">
            <span>Quick Samples:</span>
            {sampleBookings.map((no) => (
              <button
                key={no}
                onClick={() => {
                  setBookingNumber(no);
                  fetchTracking(no);
                }}
                className="font-mono text-brand-600 hover:underline font-semibold"
              >
                {no}
              </button>
            ))}
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="max-w-md mx-auto p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Tracking Details View */}
        {bookingData && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            {/* Live Map Display */}
            <TripTrackerMap
              pickupLocation={bookingData.pickupLocation}
              dropLocation={bookingData.dropLocation}
              pickupCoords={[bookingData.pickupLatitude, bookingData.pickupLongitude]}
              dropCoords={[bookingData.dropLatitude, bookingData.dropLongitude]}
              currentCoords={
                bookingData.trip
                  ? [bookingData.trip.currentLatitude, bookingData.trip.currentLongitude]
                  : undefined
              }
              distanceKm={bookingData.distance}
              status={bookingData.status}
              driverName={bookingData.driver?.name || 'Unassigned'}
              vehicleReg={bookingData.vehicle?.registrationNumber || 'PENDING'}
              interactive={true}
            />

            {/* Consignment Spec Sheet */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Route Summary */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-600" /> Route & Transit
                </h3>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold block">PICKUP POINT</span>
                    <p className="font-semibold text-slate-800">{bookingData.pickupLocation}</p>
                    <span className="text-[10px] text-slate-400">
                      Scheduled: {new Date(bookingData.pickupDate).toLocaleDateString()} at {bookingData.pickupTime}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 font-semibold block">DESTINATION POINT</span>
                    <p className="font-semibold text-slate-800">{bookingData.dropLocation}</p>
                    <span className="text-[10px] text-slate-400">Total Distance: {bookingData.distance} km</span>
                  </div>
                </div>
              </div>

              {/* Cargo & Vehicle Details */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <Package className="w-4 h-4 text-brand-600" /> Cargo & Vehicle
                </h3>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Cargo Type:</span>
                    <span className="font-semibold text-slate-800">{bookingData.cargo?.cargoType || 'General'}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Weight:</span>
                    <span className="font-semibold text-slate-800">{bookingData.cargo?.weight} Tons</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-slate-100">
                    <span className="text-slate-500">Assigned Truck:</span>
                    <span className="font-semibold text-slate-800">{bookingData.vehicle?.brand} {bookingData.vehicle?.model}</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-slate-500">Vehicle Type:</span>
                    <span className="font-semibold text-slate-800">{bookingData.vehicle?.vehicleType}</span>
                  </div>
                </div>
              </div>

              {/* Driver & Status */}
              <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-700 flex items-center gap-2">
                  <Truck className="w-4 h-4 text-brand-600" /> Carrier & Status
                </h3>

                <div className="space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Dispatch Status:</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        bookingData.status === 'DELIVERED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : bookingData.status === 'IN_TRANSIT'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {bookingData.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <span className="text-[10px] text-slate-400 font-semibold block">DRIVER IN CHARGE</span>
                    <p className="font-bold text-slate-900">{bookingData.driver?.name || 'Awaiting Driver Assignment'}</p>
                    {bookingData.driver?.phone && (
                      <span className="text-[11px] text-slate-500">Contact: {bookingData.driver.phone}</span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
};

export default TrackTripPage;
