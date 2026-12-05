import React, { useState, useEffect } from 'react';
import { Truck, MapPin, Navigation, Compass, Radio, CheckCircle, Clock } from 'lucide-react';

interface TripTrackerMapProps {
  pickupLocation: string;
  dropLocation: string;
  pickupCoords: [number, number];
  dropCoords: [number, number];
  currentCoords?: [number, number];
  distanceKm: number;
  status: string;
  driverName?: string;
  vehicleReg?: string;
  onSimulateStep?: (progressPercent: number) => void;
  interactive?: boolean;
}

export const TripTrackerMap: React.FC<TripTrackerMapProps> = ({
  pickupLocation,
  dropLocation,
  pickupCoords,
  dropCoords,
  currentCoords,
  distanceKm,
  status,
  driverName = 'Assigned Driver',
  vehicleReg = 'DL 01 AB 1234',
  onSimulateStep,
  interactive = true,
}) => {
  const [progress, setProgress] = useState<number>(() => {
    if (status === 'DELIVERED' || status === 'COMPLETED') return 1;
    if (status === 'PENDING' || status === 'SCHEDULED' || status === 'CONFIRMED') return 0.05;
    if (currentCoords) {
      const totalLat = dropCoords[0] - pickupCoords[0];
      const coveredLat = currentCoords[0] - pickupCoords[0];
      if (Math.abs(totalLat) > 0.0001) {
        return Math.max(0.05, Math.min(0.95, coveredLat / totalLat));
      }
    }
    return 0.45;
  });

  useEffect(() => {
    if (status === 'DELIVERED' || status === 'COMPLETED') {
      setProgress(1);
    } else if (status === 'IN_TRANSIT' && progress <= 0.05) {
      setProgress(0.45);
    }
  }, [status]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setProgress(val);
    if (onSimulateStep) {
      onSimulateStep(Math.round(val * 100));
    }
  };

  // SVG viewport 800 x 400
  const startX = 140;
  const startY = 290;
  const endX = 660;
  const endY = 110;
  const controlX1 = 320;
  const controlY1 = 330;
  const controlX2 = 460;
  const controlY2 = 80;

  const t = Math.max(0, Math.min(1, progress));
  const t1 = 1 - t;
  const truckX =
    t1 * t1 * t1 * startX +
    3 * t1 * t1 * t * controlX1 +
    3 * t1 * t * t * controlX2 +
    t * t * t * endX;
  const truckY =
    t1 * t1 * t1 * startY +
    3 * t1 * t1 * t * controlY1 +
    3 * t1 * t * t * controlY2 +
    t * t * t * endY;

  const dt = 0.01;
  const tNext = Math.min(1, t + dt);
  const t1Next = 1 - tNext;
  const nextX =
    t1Next * t1Next * t1Next * startX +
    3 * t1Next * t1Next * tNext * controlX1 +
    3 * t1Next * tNext * tNext * controlX2 +
    tNext * tNext * tNext * endX;
  const nextY =
    t1Next * t1Next * t1Next * startY +
    3 * t1Next * t1Next * tNext * controlY1 +
    3 * t1Next * tNext * tNext * controlY2 +
    tNext * tNext * tNext * endY;
  const angleDeg = (Math.atan2(nextY - truckY, nextX - truckX) * 180) / Math.PI;

  const currentDistCovered = (distanceKm * progress).toFixed(1);
  const remainingDist = (distanceKm * (1 - progress)).toFixed(1);
  const estimatedEtaMins = Math.max(1, Math.round((parseFloat(remainingDist) / 48) * 60));

  return (
    <div className="rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
      {/* Top Map HUD Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-slate-50/80">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-800">
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            <span>GPS Tracking Active</span>
          </div>
          <span className="text-xs text-slate-500 font-medium">
            Avg. Speed: <strong className="text-slate-800">48 km/h</strong>
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5 text-slate-700 bg-white border border-slate-200 px-3 py-1 rounded-md font-medium shadow-sm">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>Estimated Arrival: <strong>~{estimatedEtaMins} mins</strong></span>
          </div>
          <div className="text-slate-600 font-medium">
            Covered: <strong className="text-slate-900">{currentDistCovered} km</strong> of {distanceKm} km
          </div>
        </div>
      </div>

      {/* SVG Clean Map Canvas */}
      <div className="w-full h-80 sm:h-96 relative bg-[#f1f5f9]">
        <svg
          viewBox="0 0 800 400"
          className="w-full h-full select-none"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            {/* Clean Road Pattern */}
            <pattern id="lightGrid" width="60" height="60" patternUnits="userSpaceOnUse">
              <path d="M 60 0 L 0 0 0 60" fill="none" stroke="#e2e8f0" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Map Base Tile */}
          <rect width="100%" height="100%" fill="#f8fafc" />
          <rect width="100%" height="100%" fill="url(#lightGrid)" />

          {/* Secondary Arterial Roads (subtle background geometry) */}
          <path
            d="M 0 160 L 800 240"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="6"
          />
          <path
            d="M 220 0 L 260 400"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="5"
          />
          <path
            d="M 540 0 L 510 400"
            fill="none"
            stroke="#e2e8f0"
            strokeWidth="5"
          />
          <path
            d="M 0 320 C 200 310, 600 360, 800 320"
            fill="none"
            stroke="#cbd5e1"
            strokeWidth="4"
          />

          {/* Highway Route Base (Outer casing) */}
          <path
            d={`M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`}
            fill="none"
            stroke="#94a3b8"
            strokeWidth="8"
            strokeLinecap="round"
          />
          {/* Main Highway Route (Solid road core) */}
          <path
            d={`M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`}
            fill="none"
            stroke="#ffffff"
            strokeWidth="6"
            strokeLinecap="round"
          />
          {/* Active Navigation Trajectory Line (Crisp Blue) */}
          <path
            d={`M ${startX} ${startY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${endX} ${endY}`}
            fill="none"
            stroke="#0062E3"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray="8 6"
          />

          {/* Origin / Pickup Marker */}
          <g transform={`translate(${startX}, ${startY})`}>
            <circle r="14" fill="#dcfce7" />
            <circle r="8" fill="#16a34a" />
            <circle r="3" fill="#ffffff" />
            {/* Label card */}
            <rect x="-60" y="16" width="120" height="34" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <text x="0" y="29" fill="#16a34a" fontSize="10" fontWeight="bold" textAnchor="middle">
              PICKUP
            </text>
            <text x="0" y="42" fill="#334155" fontSize="9" fontWeight="600" textAnchor="middle">
              {pickupLocation.length > 18 ? pickupLocation.slice(0, 18) + '...' : pickupLocation}
            </text>
          </g>

          {/* Destination / Drop-off Marker */}
          <g transform={`translate(${endX}, ${endY})`}>
            <circle r="14" fill="#ffe4e6" />
            <circle r="8" fill="#e11d48" />
            <circle r="3" fill="#ffffff" />
            {/* Label card */}
            <rect x="-60" y="-48" width="120" height="34" rx="6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1" />
            <text x="0" y="-35" fill="#e11d48" fontSize="10" fontWeight="bold" textAnchor="middle">
              DROP-OFF
            </text>
            <text x="0" y="-22" fill="#334155" fontSize="9" fontWeight="600" textAnchor="middle">
              {dropLocation.length > 18 ? dropLocation.slice(0, 18) + '...' : dropLocation}
            </text>
          </g>

          {/* Clean Commercial Truck Marker */}
          <g
            transform={`translate(${truckX}, ${truckY}) rotate(${angleDeg})`}
            className="transition-transform duration-200"
          >
            {/* Subtle shadow */}
            <rect x="-16" y="-10" width="32" height="20" rx="4" fill="rgba(0,0,0,0.15)" transform="translate(2, 2)" />
            {/* Truck body */}
            <rect
              x="-16"
              y="-10"
              width="32"
              height="20"
              rx="4"
              fill="#0062E3"
              stroke="#ffffff"
              strokeWidth="2"
            />
            {/* Windshield */}
            <rect x="5" y="-7" width="7" height="14" rx="2" fill="#dbeafe" />
            {/* Wheels */}
            <rect x="-12" y="-12" width="6" height="3" rx="1" fill="#334155" />
            <rect x="6" y="-12" width="6" height="3" rx="1" fill="#334155" />
            <rect x="-12" y="9" width="6" height="3" rx="1" fill="#334155" />
            <rect x="6" y="9" width="6" height="3" rx="1" fill="#334155" />
          </g>
        </svg>

        {/* Live Truck Details Pill Overlay */}
        <div className="absolute bottom-4 left-4 z-10 bg-white/95 border border-slate-200 p-3 rounded-xl shadow-sm text-xs backdrop-blur-sm">
          <div className="flex items-center gap-2 mb-1">
            <Truck className="w-3.5 h-3.5 text-brand-600" />
            <span className="font-bold text-slate-900">{vehicleReg}</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-semibold uppercase">
              {status.replace('_', ' ')}
            </span>
          </div>
          <p className="text-slate-500 text-[11px]">
            Driver: <span className="font-medium text-slate-800">{driverName}</span>
          </p>
        </div>
      </div>

      {/* Telemetry Simulator Bar */}
      {interactive && (
        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2.5 text-slate-600 w-full sm:w-auto">
            <Compass className="w-4 h-4 text-slate-500" />
            <span className="font-semibold text-slate-700">Route Simulation:</span>
            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={progress}
              onChange={handleSliderChange}
              className="w-full sm:w-56 h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-brand-600"
            />
            <span className="font-mono text-xs text-brand-700 font-bold w-10 text-right">
              {Math.round(progress * 100)}%
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => {
                setProgress(0.05);
                onSimulateStep?.(5);
              }}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium"
            >
              Origin
            </button>
            <button
              onClick={() => {
                setProgress(0.5);
                onSimulateStep?.(50);
              }}
              className="px-2.5 py-1 rounded-md bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium"
            >
              Midway
            </button>
            <button
              onClick={() => {
                setProgress(1);
                onSimulateStep?.(100);
              }}
              className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-sm"
            >
              Delivered
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TripTrackerMap;
