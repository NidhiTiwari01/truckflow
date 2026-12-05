import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Truck, ShieldCheck, ArrowRight, Info, Check } from 'lucide-react';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { TRUCK_CATEGORIES } from '../../components/booking/TruckSelector';

export const PricingPage: React.FC = () => {
  const [distanceKm, setDistanceKm] = useState(65);
  const [cargoWeightTons, setCargoWeightTons] = useState(2.5);
  const [cargoType, setCargoType] = useState('Industrial Goods');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex-1 w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-100 text-brand-700 text-xs font-bold mb-3">
            <Calculator className="w-3.5 h-3.5" />
            <span>Transparent Freight Rates</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">
            Intelligent Freight Estimator
          </h1>
          <p className="text-xs text-slate-500 mt-2">
            No broker commissions or hidden surcharges. Transparent base rates, distance tariffs, and platform insurance included.
          </p>
        </div>

        {/* Dynamic Controls Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm mb-10 max-w-4xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Trip Distance: <span className="text-brand-600 font-extrabold">{distanceKm} km</span>
              </label>
              <input
                type="range"
                min="5"
                max="800"
                value={distanceKm}
                onChange={(e) => setDistanceKm(parseInt(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>5 km</span>
                <span>400 km</span>
                <span>800 km</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">
                Cargo Weight: <span className="text-brand-600 font-extrabold">{cargoWeightTons} Tons</span>
              </label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max="35"
                value={cargoWeightTons}
                onChange={(e) => setCargoWeightTons(parseFloat(e.target.value) || 0.1)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Cargo Nature</label>
              <select
                value={cargoType}
                onChange={(e) => setCargoType(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-brand-500"
              >
                <option value="General Goods">General Goods / Cartons</option>
                <option value="Industrial Goods">Industrial Machinery & Parts</option>
                <option value="FMCG">FMCG & Packaged Foods</option>
                <option value="Electronics">Electronics & IT Hardware</option>
                <option value="Construction">Construction Materials</option>
              </select>
            </div>
          </div>
        </div>

        {/* Rates Matrix */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRUCK_CATEGORIES.map((truck) => {
            const isSuitable = cargoWeightTons <= truck.capacityTons;
            const subtotal = truck.baseFare + distanceKm * truck.perKm;
            const fee = Math.round(subtotal * 0.05);
            const total = subtotal + fee;

            return (
              <div
                key={truck.type}
                className={`bg-white rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                  isSuitable
                    ? 'border-slate-200 shadow-sm hover:shadow-md'
                    : 'border-slate-200 opacity-60 bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-900">{truck.type}</span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isSuitable
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {isSuitable ? 'Recommended' : 'Overweight'}
                    </span>
                  </div>

                  <p className="text-2xl font-black text-slate-900 mb-1">
                    ₹{total.toLocaleString()}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Includes ₹{truck.baseFare} base + ₹{truck.perKm}/km × {distanceKm}km + 5% platform fee
                  </p>

                  <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-slate-600">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Max Payload: {truck.capacityTons} Tons</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>{truck.bestFor}</span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-600">
                      <Check className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Transit Insurance & E-way Bill Sync</span>
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100">
                  <Link
                    to={`/customer/book?type=${encodeURIComponent(truck.type)}&weight=${cargoWeightTons}&dist=${distanceKm}`}
                    className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-colors ${
                      isSuitable
                        ? 'bg-brand-600 hover:bg-brand-700 text-white shadow-md shadow-brand-500/20'
                        : 'bg-slate-200 text-slate-500 cursor-not-allowed pointer-events-none'
                    }`}
                  >
                    <span>Book {truck.type}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default PricingPage;
