import { z } from 'zod';

export const verifyDriverSchema = z.object({
  status: z.enum(['VERIFIED', 'REJECTED']),
  reason: z.string().optional(),
});

export const updateVehicleStatusSchema = z.object({
  status: z.enum(['AVAILABLE', 'ON_TRIP', 'MAINTENANCE', 'INACTIVE']),
});

export const updateUserStatusSchema = z.object({
  isActive: z.boolean(),
});
