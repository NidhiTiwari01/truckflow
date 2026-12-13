import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { logAudit } from '../middleware/auditMiddleware.js';
import {
  verifyDriverSchema,
  updateVehicleStatusSchema,
  updateUserStatusSchema,
} from '../validators/adminValidators.js';
import { createNotification } from '../services/notificationService.js';

export const getAdminDashboard = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalDrivers,
      pendingVerifications,
      totalVehicles,
      activeVehicles,
      totalBookings,
      activeTrips,
      paidPayments,
      recentAuditLogs,
      recentBookings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { role: 'CUSTOMER' } }),
      prisma.user.count({ where: { role: 'DRIVER' } }),
      prisma.driverProfile.count({ where: { verificationStatus: 'PENDING' } }),
      prisma.vehicle.count(),
      prisma.vehicle.count({ where: { status: 'ON_TRIP' } }),
      prisma.booking.count(),
      prisma.booking.count({ where: { status: 'IN_TRANSIT' } }),
      prisma.payment.findMany({
        where: { status: 'PAID' },
        select: { amount: true, createdAt: true },
      }),
      prisma.auditLog.findMany({
        take: 8,
        orderBy: { createdAt: 'desc' },
        include: { admin: { select: { name: true, email: true } } },
      }),
      prisma.booking.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          customer: { select: { name: true, email: true } },
          driver: { select: { name: true, phone: true } },
          vehicle: true,
          cargo: true,
        },
      }),
    ]);

    const totalRevenue = paidPayments.reduce((acc, curr) => acc + curr.amount, 0);

    const fleetUtilizationRate =
      totalVehicles > 0 ? Math.round((activeVehicles / totalVehicles) * 100) : 0;

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthlyRevenueMap: Record<string, number> = {};

    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      monthlyRevenueMap[key] = 0;
    }

    paidPayments.forEach((p) => {
      const d = new Date(p.createdAt);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
      if (monthlyRevenueMap[key] !== undefined) {
        monthlyRevenueMap[key] += p.amount;
      }
    });

    const revenueChartData = Object.entries(monthlyRevenueMap).map(([month, revenue]) => ({
      month,
      revenue,
      platformFee: Math.round(revenue * 0.05),
    }));

    ApiResponse.success(res, {
      stats: {
        totalUsers,
        totalCustomers,
        totalDrivers,
        pendingVerifications,
        totalVehicles,
        activeVehicles,
        totalBookings,
        activeTrips,
        totalRevenue,
        fleetUtilizationRate,
      },
      revenueChartData,
      recentAuditLogs,
      recentBookings,
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingDrivers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const drivers = await prisma.driverProfile.findMany({
      where: { verificationStatus: 'PENDING' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            createdAt: true,
            vehicles: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, drivers);
  } catch (error) {
    next(error);
  }
};

export const verifyDriver = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const adminId = req.user?.userId;
    const { status, reason } = verifyDriverSchema.parse(req.body);

    const driverProfile = await prisma.driverProfile.findFirst({
      where: {
        OR: [{ id }, { userId: id }],
      },
      include: { user: true },
    });

    if (!driverProfile) {
      ApiResponse.notFound(res, 'Driver profile not found');
      return;
    }

    const activeAssignment = await prisma.booking.findFirst({
      where: {
        driverId: driverProfile.userId,
        status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
      },
      select: { id: true },
    });

    if (activeAssignment && status !== 'VERIFIED') {
      ApiResponse.conflict(res, 'Cannot reject a driver while an active booking is assigned');
      return;
    }

    const updated = await prisma.driverProfile.update({
      where: { id: driverProfile.id },
      data: {
        verificationStatus: status,
        availabilityStatus: activeAssignment
          ? 'BUSY'
          : status === 'VERIFIED' ? 'AVAILABLE' : 'OFFLINE',
      },
    });

    await logAudit({
      adminId,
      action: `Driver ${status.toLowerCase()}`,
      entity: 'DRIVER',
      entityId: driverProfile.id,
      details: {
        driverName: driverProfile.user.name,
        driverEmail: driverProfile.user.email,
        status,
        reason: reason || null,
      },
    });

    await createNotification(
      driverProfile.userId,
      `Verification ${status === 'VERIFIED' ? 'Approved' : 'Rejected'}`,
      status === 'VERIFIED'
        ? 'Congratulations! Your driver account has been verified. You can now accept trips.'
        : `Your driver verification was not approved. Reason: ${reason || 'Details could not be confirmed.'}`,
      'SYSTEM'
    );

    ApiResponse.success(res, updated, `Driver successfully marked as ${status}`);
  } catch (error) {
    next(error);
  }
};

export const getAllFleet = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { vehicleType, status } = req.query;

    const where: any = {};
    if (vehicleType && typeof vehicleType === 'string') where.vehicleType = vehicleType;
    if (status && typeof status === 'string') where.status = status;

    const fleet = await prisma.vehicle.findMany({
      where,
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            phone: true,
            email: true,
            driverProfile: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, fleet);
  } catch (error) {
    next(error);
  }
};

export const updateVehicleStatus = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const adminId = req.user?.userId;
    const { status } = updateVehicleStatusSchema.parse(req.body);

    const vehicle = await prisma.vehicle.findUnique({ where: { id } });
    if (!vehicle) {
      ApiResponse.notFound(res, 'Vehicle not found');
      return;
    }

    const activeBooking = await prisma.booking.findFirst({
      where: {
        vehicleId: id,
        status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
      },
      select: { id: true },
    });

    if (activeBooking) {
      ApiResponse.conflict(res, 'Vehicle status cannot be changed while it has an active booking');
      return;
    }

    const updated = await prisma.vehicle.update({
      where: { id },
      data: { status },
    });

    await logAudit({
      adminId,
      action: 'Vehicle status updated',
      entity: 'VEHICLE',
      entityId: id,
      details: {
        registrationNumber: vehicle.registrationNumber,
        oldStatus: vehicle.status,
        newStatus: status,
      },
    });

    ApiResponse.success(res, updated, 'Vehicle status updated');
  } catch (error) {
    next(error);
  }
};

export const getAllBookings = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { status } = req.query;

    const where: any = {};
    if (status && typeof status === 'string') where.status = status;

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        customer: { select: { id: true, name: true, email: true, phone: true } },
        driver: { select: { id: true, name: true, phone: true } },
        vehicle: true,
        cargo: true,
        trip: true,
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, bookings);
  } catch (error) {
    next(error);
  }
};

export const updateBookingStatusAdmin = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const adminId = req.user?.userId;
    const { status } = req.body;

    const booking = await prisma.booking.findUnique({ where: { id } });
    if (!booking) {
      ApiResponse.notFound(res, 'Booking not found');
      return;
    }

    if (status !== 'CANCELLED') {
      ApiResponse.badRequest(
        res,
        'Administrators may only cancel bookings here; other status changes must use the booking lifecycle'
      );
      return;
    }

    if (['DELIVERED', 'CANCELLED'].includes(booking.status)) {
      ApiResponse.conflict(res, 'This booking is already in a terminal state');
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const claim = await tx.booking.updateMany({
        where: { id, status: booking.status },
        data: { status: 'CANCELLED' },
      });
      if (claim.count !== 1) return null;

      if (booking.vehicleId) {
        await tx.vehicle.updateMany({
          where: { id: booking.vehicleId, status: 'ON_TRIP' },
          data: { status: 'AVAILABLE' },
        });
      }

      if (booking.driverId) {
        const remainingActiveBooking = await tx.booking.findFirst({
          where: {
            driverId: booking.driverId,
            id: { not: id },
            status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
          },
          select: { id: true },
        });

        if (!remainingActiveBooking) {
          await tx.driverProfile.updateMany({
            where: { userId: booking.driverId, availabilityStatus: 'BUSY' },
            data: { availabilityStatus: 'AVAILABLE' },
          });
        }
      }

      return tx.booking.findUnique({ where: { id } });
    });

    if (!updated) {
      ApiResponse.conflict(res, 'Booking state changed; refresh and try again');
      return;
    }

    await logAudit({
      adminId,
      action: 'Booking status override',
      entity: 'BOOKING',
      entityId: id,
      details: {
        bookingNumber: booking.bookingNumber,
        oldStatus: booking.status,
        newStatus: status,
      },
    });

    ApiResponse.success(res, updated, 'Booking status updated by administrator');
  } catch (error) {
    next(error);
  }
};

export const getAllUsers = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { role } = req.query;

    const where: any = {};
    if (role && typeof role === 'string') where.role = role;

    const users = await prisma.user.findMany({
      where,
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
        _count: {
          select: {
            customerBookings: true,
            driverBookings: true,
            vehicles: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, users);
  } catch (error) {
    next(error);
  }
};

export const updateUserStatus = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const adminId = req.user?.userId;
    const { isActive } = updateUserStatusSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      ApiResponse.notFound(res, 'User not found');
      return;
    }

    if (user.role === 'ADMIN' && !isActive) {
      ApiResponse.badRequest(res, 'Cannot deactivate administrator accounts');
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: { id: true, name: true, email: true, isActive: true },
    });

    await logAudit({
      adminId,
      action: isActive ? 'Customer activated' : 'Customer suspended',
      entity: user.role === 'DRIVER' ? 'DRIVER' : 'CUSTOMER',
      entityId: id,
      details: {
        userName: user.name,
        userEmail: user.email,
        isActive,
      },
    });

    ApiResponse.success(
      res,
      updated,
      `User account ${isActive ? 'activated' : 'suspended'}`
    );
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { entity } = req.query;

    const where: any = {};
    if (entity && typeof entity === 'string') where.entity = entity;

    const logs = await prisma.auditLog.findMany({
      where,
      include: {
        admin: {
          select: { id: true, name: true, email: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    ApiResponse.success(res, logs);
  } catch (error) {
    next(error);
  }
};
