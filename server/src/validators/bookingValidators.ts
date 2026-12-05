import { z } from 'zod';

export const createBookingSchema = z.object({
  vehicleId: z.string().optional(),
  vehicleType: z.string().min(1, 'Vehicle type is required'),
  pickupLocation: z.string().min(3, 'Pickup location is required'),
  pickupLatitude: z.number(),
  pickupLongitude: z.number(),
  dropLocation: z.string().min(3, 'Drop location is required'),
  dropLatitude: z.number(),
  dropLongitude: z.number(),
  pickupDate: z.string().min(1, 'Pickup date is required'),
  pickupTime: z.string().min(1, 'Pickup time is required'),
  distance: z.number().positive('Distance must be greater than 0'),
  cargo: z.object({
    cargoType: z.string().min(1, 'Cargo type is required'),
    weight: z.number().positive('Weight must be greater than 0'),
    description: z.string().optional(),
    specialRequirements: z.string().optional(),
  }),
  paymentMethod: z.enum(['UPI', 'CARD', 'NET_BANKING', 'CASH_ON_DELIVERY']).default('UPI'),
});

export const cancelBookingSchema = z.object({
  reason: z.string().optional(),
});

export const estimateFareSchema = z.object({
  distanceKm: z.number().positive(),
  vehicleType: z.string(),
  cargoWeightTons: z.number().positive(),
});
