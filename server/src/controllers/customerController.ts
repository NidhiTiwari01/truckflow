import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';

export const getCustomerProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const profile = await prisma.customerProfile.findUnique({
      where: { userId },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true, avatar: true },
        },
      },
    });

    if (!profile) {
      ApiResponse.notFound(res, 'Customer profile not found');
      return;
    }

    ApiResponse.success(res, profile);
  } catch (error) {
    next(error);
  }
};

export const updateCustomerProfile = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { businessName, address, city, state, pincode } = req.body;

    const profile = await prisma.customerProfile.upsert({
      where: { userId },
      create: {
        userId: userId!,
        businessName,
        address,
        city,
        state,
        pincode,
      },
      update: {
        businessName,
        address,
        city,
        state,
        pincode,
      },
    });

    ApiResponse.success(res, profile, 'Customer profile updated successfully');
  } catch (error) {
    next(error);
  }
};

export const getCustomerDashboard = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const [totalBookings, activeBookings, completedBookings, payments] = await Promise.all([
      prisma.booking.count({ where: { customerId: userId } }),
      prisma.booking.count({
        where: {
          customerId: userId,
          status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
        },
      }),
      prisma.booking.count({
        where: {
          customerId: userId,
          status: 'DELIVERED',
        },
      }),
      prisma.payment.findMany({
        where: {
          booking: { customerId: userId },
          status: 'PAID',
        },
        select: { amount: true },
      }),
    ]);

    const totalSpent = payments.reduce((acc, curr) => acc + curr.amount, 0);

    const recentBookings = await prisma.booking.findMany({
      where: { customerId: userId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: {
        cargo: true,
        vehicle: true,
        driver: { select: { id: true, name: true, phone: true, avatar: true } },
        trip: true,
        payments: true,
      },
    });

    ApiResponse.success(res, {
      stats: {
        totalBookings,
        activeBookings,
        completedBookings,
        totalSpent,
      },
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};
