import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Truck,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Clock,
  CheckCircle2,
  Navigation,
  DollarSign,
  Phone,
  BarChart2,
} from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { TRUCK_CATEGORIES } from '../../components/booking/TruckSelector';
import { useAuth } from '../../contexts/AuthContext';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { quickDemoLogin } = useAuth();
  const [pickupCity, setPickupCity] = useState('New Delhi');
  const [dropCity, setDropCity] = useState('Noida Sector 62');
  const [selectedType, setSelectedType] = useState('Mini Truck');
  const [cargoWeight, setCargoWeight] = useState(0.8);
  const [distanceKm, setDistanceKm] = useState(25);

  const activeTruck = TRUCK_CATEGORIES.find((t) => t.type === selectedType) || TRUCK_CATEGORIES[0];
  const estimatedTotal = Math.round(
    activeTruck.baseFare +
      distanceKm * activeTruck.perKm +
      (activeTruck.baseFare + distanceKm * activeTruck.perKm) * 0.05
  );

  const handleQuickEstimate = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(
      `/customer/book?pickup=${encodeURIComponent(pickupCity)}&drop=${encodeURIComponent(
        dropCity
      )}&type=${encodeURIComponent(selectedType)}&weight=${cargoWeight}&dist=${distanceKm}`
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="pt-10 pb-16 bg-slate-50/70 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-blue-50 border border-blue-200 text-brand-700 text-xs font-semibold">
                <Truck className="w-3.5 h-3.5" />
                <span>Commercial Freight & Fleet Dispatch Network</span>
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Goods transportation made simple, reliable, and direct.
              </h1>

              <p className="text-base text-slate-600 max-w-xl leading-relaxed">
                Connect directly with verified truck owners and fleet operators. Instant quotes, live GPS cargo tracking, transparent pricing, and zero middleman markups.
              </p>

              {/* Clean 1-Click Demo Login Box */}
              <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm max-w-xl space-y-2">
                <span className="text-xs font-bold text-slate-700 block uppercase tracking-wide">
                  1-Click Role Demonstrations:
                </span>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => quickDemoLogin('CUSTOMER')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300 transition-colors flex items-center gap-1.5"
                  >
                    <span>Shipper / Customer</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                  <button
                    onClick={() => quickDemoLogin('DRIVER')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300 transition-colors flex items-center gap-1.5"
                  >
                    <span>Truck Driver / Partner</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                  <button
                    onClick={() => quickDemoLogin('ADMIN')}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-50 border border-slate-200 text-slate-800 hover:bg-slate-100 hover:border-slate-300 transition-colors flex items-center gap-1.5"
                  >
                    <span>Platform Admin</span>
                    <ArrowRight className="w-3 h-3 text-slate-400" />
                  </button>
                </div>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-slate-200 max-w-lg">
                <div>
                  <div className="text-2xl font-bold text-slate-900">100%</div>
                  <div className="text-xs text-slate-500 font-medium">Verified Carriers</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">45 mins</div>
                  <div className="text-xs text-slate-500 font-medium">Avg. Dispatch</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900">Standardized</div>
                  <div className="text-xs text-slate-500 font-medium">Kilometer Tariffs</div>
                </div>
              </div>
            </div>

            {/* Right Estimator Card */}
            <div className="lg:col-span-5">
              <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="font-bold text-sm text-slate-900">Freight Fare Estimator</h3>
                  <span className="text-[11px] font-semibold text-slate-500">Live Tariffs</span>
                </div>

                <form onSubmit={handleQuickEstimate} className="mt-4 space-y-3.5 text-xs">
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Pickup Location</label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={pickupCity}
                        onChange={(e) => setPickupCity(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-600"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-semibold mb-1">Drop Location</label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={dropCity}
                        onChange={(e) => setDropCity(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-600"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Vehicle Category</label>
                      <select
                        value={selectedType}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="w-full px-2.5 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-600 bg-white"
                      >
                        {TRUCK_CATEGORIES.map((t) => (
                          <option key={t.type} value={t.type}>
                            {t.type} ({t.capacityTons}T)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-700 font-semibold mb-1">Cargo Weight (Tons)</label>
                      <input
                        type="number"
                        step="0.1"
                        min="0.1"
                        max="35"
                        value={cargoWeight}
                        onChange={(e) => setCargoWeight(parseFloat(e.target.value) || 0.1)}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-brand-600"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-slate-600 mb-1">
                      <span>Road Distance:</span>
                      <strong className="text-slate-900">{distanceKm} km</strong>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="400"
                      value={distanceKm}
                      onChange={(e) => setDistanceKm(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
                    />
                  </div>

                  <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between mt-2">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-slate-500 block">
                        Estimated Freight
                      </span>
                      <span className="text-xl font-bold text-slate-900">
                        ₹{estimatedTotal.toLocaleString()}
                      </span>
                      <span className="text-[10px] text-slate-500 block">Includes GST & platform fee</span>
                    </div>

                    <button
                      type="submit"
                      className="px-4 py-2 rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-semibold text-xs transition-colors flex items-center gap-1.5 shadow-sm"
                    >
                      <span>Book Load</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Standardized Fleet Matrix */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-700 block mb-1">
              Standardized Fleet Matrix
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Commercial Vehicles for Every Freight Requirement
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              All vehicles are inspected for insurance, road fitness, and verified commercial carrier documentation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TRUCK_CATEGORIES.map((truck) => (
              <div
                key={truck.type}
                className="rounded-xl border border-slate-200 p-5 bg-white hover:border-slate-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="h-40 rounded-lg overflow-hidden mb-3.5 bg-slate-100">
                    <img
                      src={truck.image}
                      alt={truck.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-bold text-sm text-slate-900">{truck.type}</h3>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {truck.capacityTons}T Payload
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-medium">{truck.name}</p>
                  <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
                    {truck.desc}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500">Base: ₹{truck.baseFare}</span>
                  <span className="font-bold text-brand-700">₹{truck.perKm} / km</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enterprise Pillars */}
      <section className="py-14 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-blue-50 text-brand-600 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Verified Driver Partners</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Every carrier is checked for commercial RTO licenses, vehicle fitness, and background compliance before dispatch.
              </p>
            </div>

            <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <Navigation className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Real-Time Route Telemetry</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Accurate GPS tracking between pickup and drop-off, live estimated arrivals, and status alerts for shippers.
              </p>
            </div>

            <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-2.5">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
                <DollarSign className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-slate-900">Direct Commercial Billing</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Standardized per-kilometer rates, transparent platform fees, GST tax invoices, and multi-channel payment settlements.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LandingPage;
