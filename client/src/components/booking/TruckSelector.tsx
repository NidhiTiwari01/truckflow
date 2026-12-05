import React from 'react';
import { Truck, Check, AlertTriangle, Shield, Fuel } from 'lucide-react';
import { Vehicle } from '../../types';

interface TruckOption {
  type: string;
  name: string;
  capacityTons: number;
  baseFare: number;
  perKm: number;
  desc: string;
  image: string;
  bestFor: string;
}

export const TRUCK_CATEGORIES: TruckOption[] = [
  {
    type: 'Mini Truck',
    name: 'Tata Ace / Chota Hathi',
    capacityTons: 1.0,
    baseFare: 500,
    perKm: 25,
    desc: 'Ideal for city deliveries, small furniture, and e-commerce cartons.',
    bestFor: 'Intracity small loads up to 1,000 kg',
    image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&auto=format&fit=crop&q=80',
  },
  {
    type: 'Pickup',
    name: 'Mahindra Bolero Maxi Truck',
    capacityTons: 1.8,
    baseFare: 800,
    perKm: 32,
    desc: 'Robust open/closed body for medium commercial goods & farm produce.',
    bestFor: 'Agro items, hardware, up to 1,800 kg',
    image: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&auto=format&fit=crop&q=80',
  },
  {
    type: 'Light Truck',
    name: 'Eicher Pro 2049 (14ft)',
    capacityTons: 4.0,
    baseFare: 1400,
    perKm: 42,
    desc: 'Spacious 14ft closed container suitable for FMCG & delicate electronics.',
    bestFor: 'FMCG, electronics up to 4 Tons',
    image: 'https://images.unsplash.com/photo-1586191582056-a6642137452f?w=400&auto=format&fit=crop&q=80',
  },
  {
    type: 'Medium Truck',
    name: 'BharatBenz 1617R (20ft)',
    capacityTons: 9.0,
    baseFare: 2200,
    perKm: 58,
    desc: 'Multi-axle intermediate transport for manufacturing equipment & metal coils.',
    bestFor: 'Industrial machinery up to 9 Tons',
    image: 'https://images.unsplash.com/photo-1559297434-fae8a1916a79?w=400&auto=format&fit=crop&q=80',
  },
  {
    type: 'Heavy Truck',
    name: 'Volvo FM 420 / 10 Wheeler',
    capacityTons: 18.0,
    baseFare: 3500,
    perKm: 78,
    desc: 'Heavy long-haul prime mover for raw materials and heavy infrastructure parts.',
    bestFor: 'Heavy building & civil works up to 18 Tons',
    image: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?w=400&auto=format&fit=crop&q=80',
  },
  {
    type: 'Container Truck',
    name: '32ft Multi-Axle Container',
    capacityTons: 32.0,
    baseFare: 5000,
    perKm: 95,
    desc: 'All-weather secure inter-state dry box container with container seals.',
    bestFor: 'Inter-state shipping up to 32 Tons',
    image: 'https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?w=400&auto=format&fit=crop&q=80',
  },
];

interface TruckSelectorProps {
  selectedType: string;
  onSelectType: (type: string) => void;
  cargoWeightTons: number;
  distanceKm?: number;
  availableVehicles?: Vehicle[];
}

export const TruckSelector: React.FC<TruckSelectorProps> = ({
  selectedType,
  onSelectType,
  cargoWeightTons,
  distanceKm = 25,
}) => {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-slate-700">
          Select Vehicle Category
        </label>
        <span className="text-[11px] text-slate-500">
          Cargo Weight: <strong className="text-slate-800">{cargoWeightTons} Tons</strong>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {TRUCK_CATEGORIES.map((truck) => {
          const isSelected = selectedType === truck.type;
          const isOverweight = cargoWeightTons > truck.capacityTons;
          const estimatedCost = Math.round(truck.baseFare + distanceKm * truck.perKm);

          return (
            <div
              key={truck.type}
              onClick={() => onSelectType(truck.type)}
              className={`relative rounded-xl border p-4 cursor-pointer transition-all ${
                isSelected
                  ? 'border-brand-600 bg-brand-50/50 ring-2 ring-brand-500/20 shadow-md'
                  : 'border-slate-200 hover:border-slate-300 bg-white hover:shadow-sm'
              } ${isOverweight ? 'opacity-70' : ''}`}
            >
              {isSelected && (
                <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-brand-600 text-white flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              )}

              <div className="flex items-start gap-3">
                <img
                  src={truck.image}
                  alt={truck.name}
                  className="w-16 h-16 rounded-lg object-cover ring-1 ring-slate-200"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-xs text-slate-900">{truck.type}</h4>
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-slate-100 text-slate-700">
                      {truck.capacityTons}T Cap
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{truck.name}</p>
                  <p className="text-xs font-extrabold text-brand-700 mt-1">
                    ~₹{estimatedCost.toLocaleString()} <span className="text-[10px] font-normal text-slate-500">(@{distanceKm}km)</span>
                  </p>
                </div>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Base: ₹{truck.baseFare}</span>
                <span>₹{truck.perKm}/km</span>
              </div>

              {isOverweight && (
                <div className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  <span>Exceeds capacity by {(cargoWeightTons - truck.capacityTons).toFixed(1)}T</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default TruckSelector;
