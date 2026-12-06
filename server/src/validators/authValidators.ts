import { z } from 'zod';

export const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(10, 'Phone must be at least 10 characters'),
  password: z.string().min(12, 'Password must be at least 12 characters').max(128, 'Password must be at most 128 characters'),
  role: z.enum(['CUSTOMER', 'DRIVER'], {
    errorMap: () => ({ message: 'Role must be CUSTOMER or DRIVER' }),
  }),
  // Customer profile fields (optional if DRIVER)
  businessName: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  // Driver profile fields (required if DRIVER)
  licenseNumber: z.string().optional(),
  licenseExpiry: z.string().optional(),
  experience: z.number().int().min(0).optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(10).optional(),
  avatar: z.string().url().optional().or(z.literal('')),
  businessName: z.string().optional(),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  pincode: z.string().optional(),
  experience: z.number().int().min(0).optional(),
  licenseNumber: z.string().optional(),
  licenseExpiry: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(12, 'New password must be at least 12 characters').max(128, 'New password must be at most 128 characters'),
});
