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
                driverProfile: {
                  select: {
                    rating: true,
                    totalTrips: true,
                    verificationStatus: true,
                  },
                },
              },
            },
            vehicle: {
              select: {
                id: true,
                brand: true,
                model: true,
                vehicleType: true,
                registrationNumber: true,
                capacity: true,
                status: true,
                imageUrl: true,
              },
            },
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

    if (!['DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'].includes(trip.booking.status)) {
      ApiResponse.badRequest(res, 'This booking is not in an active trip state');
      return;
    }

    const pct = progressPercent / 100;
    const distanceCovered = Number((trip.booking.distance * pct).toFixed(1));
    if (distanceCovered < trip.distanceTravelled) {
      ApiResponse.badRequest(res, 'Trip progress cannot move backwards');
      return;
    }

    const pLat = trip.booking.pickupLatitude;
    const pLng = trip.booking.pickupLongitude;
    const dLat = trip.booking.dropLatitude;
    const dLng = trip.booking.dropLongitude;
    const currentLat = Number((pLat + (dLat - pLat) * pct).toFixed(6));
    const currentLng = Number((pLng + (dLng - pLng) * pct).toFixed(6));

    const isComplete = pct >= 1;
    const isAtPickup = pct > 0 && pct <= 0.05;
    const bookingStatus = isComplete
      ? 'DELIVERED'
      : isAtPickup
        ? 'DRIVER_ARRIVED'
        : pct === 0
          ? trip.booking.status
          : 'IN_TRANSIT';
    const tripStatus = isComplete
      ? 'COMPLETED'
      : isAtPickup
        ? 'AT_PICKUP'
        : pct === 0
          ? trip.status
          : 'IN_TRANSIT';

    const updated = await prisma.$transaction(async (tx) => {
      const bookingClaim = await tx.booking.updateMany({
        where: {
          id: trip.bookingId,
          driverId: trip.booking.driverId,
          status: { in: ['DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
        },
        data: { status: bookingStatus },
      });
      if (bookingClaim.count !== 1) return null;

      const tripClaim = await tx.trip.updateMany({
        where: {
          id: trip.id,
          status: { notIn: ['COMPLETED', 'DELIVERED'] },
          distanceTravelled: { lte: distanceCovered },
        },
        data: {
          currentLatitude: currentLat,
          currentLongitude: currentLng,
          distanceTravelled: distanceCovered,
          status: tripStatus,
          completedAt: isComplete ? new Date() : undefined,
        },
      });
      if (tripClaim.count !== 1) {
        throw new Error('TRIP_PROGRESS_CHANGED');
      }

      if (isComplete && trip.booking.vehicleId) {
        await tx.vehicle.updateMany({
          where: { id: trip.booking.vehicleId },
          data: { status: 'AVAILABLE' },
        });
        await tx.driverProfile.updateMany({
          where: { userId: trip.booking.driverId || undefined },
          data: {
            availabilityStatus: 'AVAILABLE',
            totalTrips: { increment: 1 },
          },
        });
      }

      return tx.trip.findUnique({ where: { id: trip.id } });
    });

    if (!updated) {
      ApiResponse.conflict(res, 'Trip state changed; refresh and try again');
      return;
    }

    ApiResponse.success(res, updated, 'Trip simulation updated');
  } catch (error) {
    if (error instanceof Error && error.message === 'TRIP_PROGRESS_CHANGED') {
      ApiResponse.conflict(res, 'Trip progress changed concurrently; refresh and try again');
      return;
    }
    next(error);
  }
};
