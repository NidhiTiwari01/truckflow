import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt.js';
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
} from '../validators/authValidators.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';

export const register = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = registerSchema.parse(req.body);

    const existingUser = await prisma.user.findUnique({
      where: { email: validatedData.email.toLowerCase() },
    });

    if (existingUser) {
      ApiResponse.badRequest(res, 'Email is already registered');
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(validatedData.password, salt);

    const newUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: validatedData.name,
          email: validatedData.email.toLowerCase(),
          phone: validatedData.phone,
          passwordHash,
          role: validatedData.role,
        },
      });

      if (validatedData.role === 'CUSTOMER') {
        await tx.customerProfile.create({
          data: {
            userId: user.id,
            businessName: validatedData.businessName || null,
            address: validatedData.address || null,
            city: validatedData.city || null,
            state: validatedData.state || null,
            pincode: validatedData.pincode || null,
          },
        });
      } else if (validatedData.role === 'DRIVER') {
        await tx.driverProfile.create({
          data: {
            userId: user.id,
            licenseNumber: validatedData.licenseNumber || 'PENDING_ENTRY',
            licenseExpiry: validatedData.licenseExpiry
              ? new Date(validatedData.licenseExpiry)
              : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000 * 3),
            experience: validatedData.experience || 1,
            availabilityStatus: 'OFFLINE',
            verificationStatus: 'PENDING',
          },
        });
      }

      return user;
    });

    const tokenPayload = {
      userId: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    ApiResponse.success(
      res,
      {
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          phone: newUser.phone,
          role: newUser.role,
          avatar: newUser.avatar,
        },
        accessToken,
        refreshToken,
      },
      'User registered successfully',
      201
    );
  } catch (error) {
    next(error);
  }
};

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const validatedData = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({
      where: { email: validatedData.email.toLowerCase() },
      include: {
        customerProfile: true,
        driverProfile: true,
      },
    });

    if (!user) {
      ApiResponse.unauthorized(res, 'Invalid email or password');
      return;
    }

    if (!user.isActive) {
      ApiResponse.forbidden(res, 'Account has been deactivated. Please contact support.');
      return;
    }

    const isMatch = await bcrypt.compare(validatedData.password, user.passwordHash);
    if (!isMatch) {
      ApiResponse.unauthorized(res, 'Invalid email or password');
      return;
    }

    const tokenPayload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = signAccessToken(tokenPayload);
    const refreshToken = signRefreshToken(tokenPayload);

    ApiResponse.success(
      res,
      {
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          avatar: user.avatar,
          profile: user.role === 'DRIVER' ? user.driverProfile : user.customerProfile,
        },
        accessToken,
        refreshToken,
      },
      'Login successful'
    );
  } catch (error) {
    next(error);
  }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { refreshToken } = refreshTokenSchema.parse(req.body);

    const payload = verifyRefreshToken(refreshToken);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, email: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      ApiResponse.unauthorized(res, 'User inactive or invalid');
      return;
    }

    const newAccessToken = signAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    ApiResponse.success(
      res,
      {
        accessToken: newAccessToken,
      },
      'Token refreshed successfully'
    );
  } catch (error) {
    ApiResponse.unauthorized(res, 'Invalid or expired refresh token');
  }
};

export const logout = async (req: Request, res: Response) => {
  ApiResponse.success(res, null, 'Logged out successfully');
};

export const getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?.userId;

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        customerProfile: true,
        driverProfile: true,
      },
    });

    if (!user) {
      ApiResponse.notFound(res, 'User profile not found');
      return;
    }

    ApiResponse.success(res, {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar,
      isActive: user.isActive,
      createdAt: user.createdAt,
      profile: user.role === 'DRIVER' ? user.driverProfile : user.customerProfile,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const validatedData = updateProfileSchema.parse(req.body);

    const updatedUser = await prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id: userId },
        data: {
          name: validatedData.name,
          phone: validatedData.phone,
          avatar: validatedData.avatar,
        },
      });

      if (user.role === 'CUSTOMER') {
        await tx.customerProfile.upsert({
          where: { userId },
          create: {
            userId: user.id,
            businessName: validatedData.businessName,
            address: validatedData.address,
            city: validatedData.city,
            state: validatedData.state,
            pincode: validatedData.pincode,
          },
          update: {
            businessName: validatedData.businessName,
            address: validatedData.address,
            city: validatedData.city,
            state: validatedData.state,
            pincode: validatedData.pincode,
          },
        });
      } else if (user.role === 'DRIVER') {
        await tx.driverProfile.upsert({
          where: { userId },
          create: {
            userId: user.id,
            licenseNumber: validatedData.licenseNumber || 'PENDING',
            licenseExpiry: validatedData.licenseExpiry
              ? new Date(validatedData.licenseExpiry)
              : new Date(),
            experience: validatedData.experience || 1,
          },
          update: {
            experience: validatedData.experience,
            licenseNumber: validatedData.licenseNumber,
            licenseExpiry: validatedData.licenseExpiry
              ? new Date(validatedData.licenseExpiry)
              : undefined,
          },
        });
      }

      return user;
    });

    const refreshed = await prisma.user.findUnique({
      where: { id: updatedUser.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        avatar: true,
        isActive: true,
        createdAt: true,
        customerProfile: true,
        driverProfile: true,
      },
    });

    ApiResponse.success(res, refreshed, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

export const changePassword = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      ApiResponse.notFound(res, 'User not found');
      return;
    }

    const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!isMatch) {
      ApiResponse.badRequest(res, 'Current password is incorrect');
      return;
    }

    const salt = await bcrypt.genSalt(10);
    const newPasswordHash = await bcrypt.hash(newPassword, salt);

    await prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    ApiResponse.success(res, null, 'Password changed successfully');
  } catch (error) {
    next(error);
  }
};
