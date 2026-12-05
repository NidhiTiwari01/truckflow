import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Truck,
  MapPin,
  Package,
  Calendar,
  Clock,
  ArrowRight,
  ShieldCheck,
  AlertCircle,
  FileText,
} from 'lucide-react';
import TruckSelector, { TRUCK_CATEGORIES } from '../../components/booking/TruckSelector';
import MockPaymentModal from '../../components/payment/MockPaymentModal';
import api from '../../services/api';

export const NewBookingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [pickupLocation, setPickupLocation] = useState(
    searchParams.get('pickup') || 'Okhla Phase III, New Delhi'
  );
  const [pickupLatitude, setPickupLatitude] = useState(28.5355);
  const [pickupLongitude, setPickupLongitude] = useState(77.2603);

  const [dropLocation, setDropLocation] = useState(
    searchParams.get('drop') || 'Sector 62 Electronic City, Noida'
  );
  const [dropLatitude, setDropLatitude] = useState(28.628);
  const [dropLongitude, setDropLongitude] = useState(77.3649);

  const [distanceKm, setDistanceKm] = useState(
    parseInt(searchParams.get('dist') || '28', 10)
  );

  const [cargoType, setCargoType] = useState('Electronics');
  const [cargoWeightTons, setCargoWeightTons] = useState(
    parseFloat(searchParams.get('weight') || '0.8')
  );
  const [cargoDescription, setCargoDescription] = useState('Computer servers and UPS battery backup racks.');
  const [specialRequirements, setSpecialRequirements] = useState('Waterproof tarp cover & fragile cargo straps.');

  const [selectedType, setSelectedType] = useState(
    searchParams.get('type') || 'Mini Truck'
  );

  const [pickupDate, setPickupDate] = useState(new Date().toISOString().split('T')[0]);
  const [pickupTime, setPickupTime] = useState('11:30 AM');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdBooking, setCreatedBooking] = useState<any>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);

  const activeTruck = TRUCK_CATEGORIES.find((t) => t.type === selectedType) || TRUCK_CATEGORIES[0];
  const baseCost = activeTruck.baseFare + distanceKm * activeTruck.perKm;
  const surcharge = cargoWeightTons > activeTruck.capacityTons * 0.8 ? Math.round(baseCost * 0.15) : 0;
  const subtotal = baseCost + surcharge;
  const serviceFee = Math.round(subtotal * 0.05);
  const totalAmount = subtotal + serviceFee;

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (cargoWeightTons > activeTruck.capacityTons) {
      setError(`Cargo weight (${cargoWeightTons}T) exceeds ${selectedType} capacity (${activeTruck.capacityTons}T). Please select a larger truck category.`);
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = {
        vehicleType: selectedType,
        pickupLocation,
        pickupLatitude,
        pickupLongitude,
        dropLocation,
        dropLatitude,
        dropLongitude,
        pickupDate,
        pickupTime,
        distance: distanceKm,
        cargo: {
          cargoType,
          weight: cargoWeightTons,
          description: cargoDescription,
          specialRequirements,
        },
        paymentMethod: 'UPI',
      };

      const res = await api.post('/bookings', payload);
      if (res.data.success) {
        setCreatedBooking(res.data.data.booking);
        setShowPaymentModal(true);
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to initialize booking.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSuccess = () => {
    setShowPaymentModal(false);
    navigate(`/customer/bookings/${createdBooking.id}`);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <div className="flex items-center gap-2 text-brand-600 font-bold text-xs uppercase tracking-wider mb-1">
          <Truck className="w-4 h-4" />
          <span>Dispatch Consignment</span>
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Schedule Freight Transport</h1>
        <p className="text-xs text-slate-500">
          Match loads with verified trucks, calculate instant transparent tariffs, and dispatch.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleBookingSubmit} className="space-y-6">
        {/* Step 1: Route Setup */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-600" />
            <span>1. Route & Distance Specifications</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pickup Address / Warehouse</label>
              <input
                type="text"
                value={pickupLocation}
                onChange={(e) => setPickupLocation(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Drop-off Destination Address</label>
              <input
                type="text"
                value={dropLocation}
                onChange={(e) => setDropLocation(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
              <span>Road Distance:</span>
              <span className="font-bold text-slate-900">{distanceKm} km</span>
            </div>
            <input
              type="range"
              min="5"
              max="500"
              value={distanceKm}
              onChange={(e) => setDistanceKm(parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
          </div>
        </div>

        {/* Step 2: Cargo Details */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Package className="w-4 h-4 text-brand-600" />
            <span>2. Cargo Specifications</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Cargo Category</label>
              <select
                value={cargoType}
                onChange={(e) => setCargoType(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
              >
                <option value="Electronics">Electronics & IT Hardware</option>
                <option value="General Goods">General Goods & Packaged Cartons</option>
                <option value="Industrial Equipment">Industrial Equipment & Tools</option>
                <option value="Food">Packaged Food & Agro Items</option>
                <option value="Furniture">Furniture & Household</option>
                <option value="Construction Material">Construction Materials & Tiles</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Total Weight (Tons)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="35"
                value={cargoWeightTons}
                onChange={(e) => setCargoWeightTons(parseFloat(e.target.value) || 0.1)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Description / Notes</label>
              <input
                type="text"
                value={cargoDescription}
                onChange={(e) => setCargoDescription(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Handling Notes</label>
              <input
                type="text"
                value={specialRequirements}
                onChange={(e) => setSpecialRequirements(e.target.value)}
                placeholder="e.g. Waterproof tarp cover"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>
          </div>
        </div>

        {/* Step 3: Truck Selector */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <TruckSelector
            selectedType={selectedType}
            onSelectType={setSelectedType}
            cargoWeightTons={cargoWeightTons}
            distanceKm={distanceKm}
          />
        </div>

        {/* Step 4: Schedule */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-brand-600" />
            <span>4. Schedule Dispatch</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Pickup Date</label>
              <input
                type="date"
                value={pickupDate}
                onChange={(e) => setPickupDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Preferred Time Window</label>
              <select
                value={pickupTime}
                onChange={(e) => setPickupTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-slate-900 focus:outline-none focus:ring-1 focus:ring-brand-500 bg-white"
              >
                <option value="08:00 AM">Morning (08:00 AM - 11:00 AM)</option>
                <option value="11:30 AM">Midday (11:30 AM - 02:00 PM)</option>
                <option value="03:00 PM">Afternoon (03:00 PM - 06:00 PM)</option>
                <option value="08:00 PM">Evening Freight (08:00 PM - 11:00 PM)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Step 5: Summary & Confirm Bar (Clean Light Style) */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              Total Freight Payable
            </span>
            <div className="text-2xl font-bold text-slate-900">
              ₹{totalAmount.toLocaleString()}
            </div>
            <span className="text-xs text-slate-500 block">
              Includes base tariff (₹{activeTruck.baseFare}) + {distanceKm}km distance + 5% platform fee & GST
            </span>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs shadow-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
          >
            <span>{isSubmitting ? 'Confirming...' : 'Confirm & Proceed to Payment'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </form>

      {createdBooking && (
        <MockPaymentModal
          isOpen={showPaymentModal}
          onClose={() => setShowPaymentModal(false)}
          bookingId={createdBooking.id}
          bookingNumber={createdBooking.bookingNumber}
          amount={createdBooking.totalAmount}
          onPaymentSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

export default NewBookingPage;
