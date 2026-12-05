import { z } from 'zod';

export const updateAvailabilitySchema = z.object({
  availabilityStatus: z.enum(['AVAILABLE', 'BUSY', 'OFFLINE']),
});

export const updateLocationSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  tripId: z.string().optional(),
});

export const createVehicleSchema = z.object({
  registrationNumber: z.string().min(4, 'Registration number is required'),
  vehicleType: z.enum([
    'Mini Truck',
    'Pickup',
    'Light Truck',
    'Medium Truck',
    'Heavy Truck',
    'Container Truck',
  ]),
  brand: z.string().min(1, 'Brand is required'),
  model: z.string().min(1, 'Model is required'),
  manufacturingYear: z.number().int().min(1990).max(new Date().getFullYear() + 1),
  capacity: z.number().positive('Capacity must be greater than 0'),
  fuelType: z.enum(['Diesel', 'CNG', 'Electric', 'Petrol']).default('Diesel'),
  insuranceExpiry: z.string().min(1, 'Insurance expiry date is required'),
  fitnessExpiry: z.string().min(1, 'Fitness expiry date is required'),
  imageUrl: z.string().optional(),
});

export const updateVehicleSchema = createVehicleSchema.partial();
