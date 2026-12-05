export interface FareCalculationInput {
  distanceKm: number;
  vehicleType: string;
  cargoWeightTons: number;
}

export interface FareCalculationResult {
  baseFare: number;
  distanceFare: number;
  weightSurcharge: number;
  subtotal: number;
  serviceFee: number;
  totalAmount: number;
}

const VEHICLE_RATES: Record<string, { baseFare: number; perKm: number; maxWeightTons: number }> = {
  'Mini Truck': { baseFare: 500, perKm: 25, maxWeightTons: 1.0 },
  'Pickup': { baseFare: 800, perKm: 32, maxWeightTons: 1.8 },
  'Light Truck': { baseFare: 1400, perKm: 42, maxWeightTons: 4.0 },
  'Medium Truck': { baseFare: 2200, perKm: 58, maxWeightTons: 9.0 },
  'Heavy Truck': { baseFare: 3500, perKm: 78, maxWeightTons: 18.0 },
  'Container Truck': { baseFare: 5000, perKm: 95, maxWeightTons: 32.0 },
};

export function calculateFare(input: FareCalculationInput): FareCalculationResult {
  const rateConfig = VEHICLE_RATES[input.vehicleType] || VEHICLE_RATES['Mini Truck'];
  const baseFare = rateConfig.baseFare;
  const distanceFare = Math.round(input.distanceKm * rateConfig.perKm);

  // Extra surcharge if weight exceeds 80% of vehicle's max capacity
  let weightSurcharge = 0;
  if (input.cargoWeightTons > rateConfig.maxWeightTons * 0.8) {
    weightSurcharge = Math.round(distanceFare * 0.15); // 15% surcharge
  }

  const subtotal = baseFare + distanceFare + weightSurcharge;
  const serviceFee = Math.round(subtotal * 0.05); // 5% platform fee
  const totalAmount = subtotal + serviceFee;

  return {
    baseFare,
    distanceFare,
    weightSurcharge,
    subtotal,
    serviceFee,
    totalAmount,
  };
}
