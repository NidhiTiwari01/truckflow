import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const getTripById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    const trip = await prisma.trip.findFirst({
      where: {
        OR: [{ id }, { bookingId: id }],
      },
      include: {
        booking: {
          include: {
            customer: { select: { name: true, phone: true } },
            driver: {
              select: {
                name: true,
                phone: true,
                driverProfile: true,
              },
            },
            vehicle: true,
            cargo: true,
          },
        },
      },
    });

    if (!trip) {
      ApiResponse.notFound(res, 'Trip not found');
      return;
    }
    const userId = req.user?.userId;
    if (req.user?.role !== 'ADMIN' && trip.booking.customerId !== userId && trip.booking.driverId !== userId) {
      ApiResponse.forbidden(res, 'You are not authorized to view this trip');
      return;
    }

    ApiResponse.success(res, trip);
  } catch (error) {
    next(error);
  }
};

export const getTripLocation = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    const trip = await prisma.trip.findFirst({
      where: {
        OR: [{ id }, { bookingId: id }],
      },
      select: {
        id: true,
        bookingId: true,
        currentLatitude: true,
        currentLongitude: true,
        status: true,
        distanceTravelled: true,
        estimatedArrival: true,
        startedAt: true,
        completedAt: true,
        booking: {
          select: {
            customerId: true,
            driverId: true,
            bookingNumber: true,
            pickupLocation: true,
            pickupLatitude: true,
            pickupLongitude: true,
            dropLocation: true,
            dropLatitude: true,
            dropLongitude: true,
            distance: true,
            status: true,
          },
        },
      },
    });

    if (!trip) {
      ApiResponse.notFound(res, 'Trip not found');
      return;
    }

    const userId = req.user?.userId;
    if (req.user?.role !== 'ADMIN' && trip.booking.customerId !== userId && trip.booking.driverId !== userId) {
      ApiResponse.forbidden(res, 'You are not authorized to view this trip location');
      return;
    }

    ApiResponse.success(res, trip);
  } catch (error) {
    next(error);
  }
};

export const simulateTripStep = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;
    const progressPercent = Number(req.body?.progressPercent);
    if (!Number.isFinite(progressPercent) || progressPercent < 0 || progressPercent > 100) {
      ApiResponse.badRequest(res, 'progressPercent must be a number from 0 to 100');
      return;
    }

    const trip = await prisma.trip.findFirst({
      where: {
        OR: [{ id }, { bookingId: id }],
      },
      include: { booking: true },
    });

    if (!trip || !trip.booking) {
      ApiResponse.notFound(res, 'Trip or associated booking not found');
      return;
    }
    if (req.user?.role !== 'ADMIN' && (req.user?.role !== 'DRIVER' || trip.booking.driverId !== req.user.userId)) {
      ApiResponse.forbidden(res, 'Only the assigned driver or an administrator can update this trip');
      return;
    }

    const pct = Math.max(0, Math.min(100, progressPercent)) / 100;

    const pLat = trip.booking.pickupLatitude;
    const pLng = trip.booking.pickupLongitude;
    const dLat = trip.booking.dropLatitude;
    const dLng = trip.booking.dropLongitude;

    const currentLat = Number((pLat + (dLat - pLat) * pct).toFixed(6));
    const currentLng = Number((pLng + (dLng - pLng) * pct).toFixed(6));
    const distanceCovered = Number((trip.booking.distance * pct).toFixed(1));

    let tripStatus = 'IN_TRANSIT';
    let bookingStatus = 'IN_TRANSIT';

    if (pct <= 0.05) {
      tripStatus = 'AT_PICKUP';
      bookingStatus = 'DRIVER_ARRIVED';
    } else if (pct >= 0.98) {
      tripStatus = 'COMPLETED';
      bookingStatus = 'DELIVERED';
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updatedTrip = await tx.trip.update({
        where: { id: trip.id },
        data: {
          currentLatitude: currentLat,
          currentLongitude: currentLng,
          distanceTravelled: distanceCovered,
          status: tripStatus,
          completedAt: pct >= 0.98 ? new Date() : undefined,
        },
      });

      await tx.booking.update({
        where: { id: trip.bookingId },
        data: { status: bookingStatus },
      });

      if (pct >= 0.98 && trip.booking.vehicleId) {
        await tx.vehicle.update({
          where: { id: trip.booking.vehicleId },
          data: { status: 'AVAILABLE' },
        });
      }

      return updatedTrip;
    });

    ApiResponse.success(res, updated, 'Trip simulation updated');
  } catch (error) {
    next(error);
  }
};
