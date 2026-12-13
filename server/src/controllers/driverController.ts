import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import {
  updateAvailabilitySchema,
  updateLocationSchema,
  createVehicleSchema,
  updateVehicleSchema,
} from '../validators/driverValidators.js';
import { createNotification } from '../services/notificationService.js';

export const getDriverDashboard = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const [driverProfile, vehicles, activeTripBooking, pendingRequestsCount] = await Promise.all([
      prisma.driverProfile.findUnique({ where: { userId } }),
      prisma.vehicle.findMany({ where: { ownerId: userId } }),
      prisma.booking.findFirst({
        where: {
          driverId: userId,
          status: { in: ['DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
        },
        include: {
          cargo: true,
          trip: true,
          customer: { select: { name: true, phone: true } },
          vehicle: true,
        },
      }),
      prisma.booking.count({
        where: {
          status: 'PENDING',
        },
      }),
    ]);

    const completedBookings = await prisma.booking.findMany({
      where: {
        driverId: userId,
        status: 'DELIVERED',
      },
      select: { estimatedFare: true, createdAt: true },
    });

    const totalEarnings = completedBookings.reduce((sum, b) => sum + b.estimatedFare, 0);

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayBookings = completedBookings.filter(
      (b) => new Date(b.createdAt) >= todayStart
    );
    const todayEarnings = todayBookings.reduce((sum, b) => sum + b.estimatedFare, 0);

    ApiResponse.success(res, {
      profile: driverProfile,
      stats: {
        totalEarnings,
        todayEarnings,
        totalTrips: driverProfile?.totalTrips || 0,
        rating: driverProfile?.rating || 5.0,
        availabilityStatus: driverProfile?.availabilityStatus || 'OFFLINE',
        verificationStatus: driverProfile?.verificationStatus || 'PENDING',
        vehiclesCount: vehicles.length,
        pendingRequestsCount,
      },
      activeTrip: activeTripBooking,
      vehicles,
    });
  } catch (error) {
    next(error);
  }
};

export const getDriverRequests = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const driver = await prisma.driverProfile.findUnique({ where: { userId } });
    if (!driver || driver.verificationStatus !== 'VERIFIED') {
      ApiResponse.badRequest(res, 'Driver must be verified to accept ride requests');
      return;
    }

    const requests = await prisma.booking.findMany({
      where: {
        OR: [
          { status: 'PENDING', driverId: null },
          { status: 'PENDING', driverId: userId },
        ],
      },
      include: {
        cargo: true,
        customer: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, requests);
  } catch (error) {
    next(error);
  }
};

export const acceptBookingRequest = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const driverProfile = await prisma.driverProfile.findUnique({ where: { userId } });
    if (driverProfile?.verificationStatus !== 'VERIFIED') {
      ApiResponse.badRequest(res, 'Only verified drivers can accept bookings');
      return;
    }

    const vehicle = await prisma.vehicle.findFirst({
      where: { ownerId: userId, status: 'AVAILABLE' },
    });

    if (!vehicle) {
      ApiResponse.badRequest(res, 'No available vehicle found. Please register or free a vehicle.');
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      // Claim the booking only if it is still unassigned and pending. This
      // conditional write prevents two drivers accepting the same request.
      const bookingClaim = await tx.booking.updateMany({
        where: { id, status: 'PENDING', driverId: null },
        data: {
          driverId: userId,
          vehicleId: vehicle.id,
          status: 'DRIVER_ASSIGNED',
        },
      });

      if (bookingClaim.count !== 1) {
        return null;
      }

      // A driver can hold only one active assignment. Claim availability
      // conditionally so concurrent accepts cannot assign multiple bookings.
      const driverClaim = await tx.driverProfile.updateMany({
        where: { userId, verificationStatus: 'VERIFIED', availabilityStatus: 'AVAILABLE' },
        data: { availabilityStatus: 'BUSY' },
      });
      if (driverClaim.count !== 1) {
        throw new Error('DRIVER_NO_LONGER_AVAILABLE');
      }

      // Reserve the selected vehicle in the same transaction. If it was
      // claimed elsewhere, throw so the booking claim is rolled back too.
      const vehicleClaim = await tx.vehicle.updateMany({
        where: { id: vehicle.id, ownerId: userId, status: 'AVAILABLE' },
        data: { status: 'ON_TRIP' },
      });

      if (vehicleClaim.count !== 1) {
        throw new Error('VEHICLE_NO_LONGER_AVAILABLE');
      }

      return tx.booking.findUnique({
        where: { id },
        include: {
          customer: {
            select: { id: true, name: true, email: true, phone: true, avatar: true },
          },
          cargo: true,
          trip: true,
        },
      });
    });

    if (!updated) {
      ApiResponse.conflict(res, 'Booking is no longer available to accept');
      return;
    }

    await createNotification(
      updated.customerId,
      'Driver Assigned',
      `Driver has accepted your booking #${updated.bookingNumber} with vehicle ${vehicle.registrationNumber}.`,
      'TRIP'
    );

    ApiResponse.success(res, updated, 'Booking request accepted');
  } catch (error) {
    if (error instanceof Error && error.message === 'VEHICLE_NO_LONGER_AVAILABLE') {
      ApiResponse.conflict(res, 'Selected vehicle is no longer available');
      return;
    }
    if (error instanceof Error && error.message === 'DRIVER_NO_LONGER_AVAILABLE') {
      ApiResponse.conflict(res, 'You already have an active assignment or are no longer available');
      return;
    }
    next(error);
  }
};

export const rejectBookingRequest = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const booking = await prisma.booking.findFirst({
      where: { id, driverId: userId, status: 'DRIVER_ASSIGNED' },
      select: { id: true, vehicleId: true },
    });
    if (!booking) {
      ApiResponse.notFound(res, 'Assigned booking request not found');
      return;
    }

    const rejected = await prisma.$transaction(async (tx) => {
      const claim = await tx.booking.updateMany({
        where: { id, driverId: userId, status: 'DRIVER_ASSIGNED' },
        data: { driverId: null, vehicleId: null, status: 'PENDING' },
      });
      if (claim.count !== 1) return false;

      if (booking.vehicleId) {
        await tx.vehicle.updateMany({
          where: { id: booking.vehicleId, ownerId: userId, status: 'ON_TRIP' },
          data: { status: 'AVAILABLE' },
        });
      }

      const remainingActiveBooking = await tx.booking.findFirst({
        where: {
          driverId: userId,
          status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
        },
        select: { id: true },
      });

      if (!remainingActiveBooking) {
        await tx.driverProfile.updateMany({
          where: { userId, availabilityStatus: 'BUSY' },
          data: { availabilityStatus: 'AVAILABLE' },
        });
      }
      return true;
    });

    if (!rejected) {
      ApiResponse.conflict(res, 'Booking state changed; refresh and try again');
      return;
    }

    ApiResponse.success(res, null, 'Booking request rejected');
  } catch (error) {
    next(error);
  }
};

export const getDriverTrips = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { status } = req.query;

    const where: any = { driverId: userId };
    if (status && typeof status === 'string') {
      where.status = status;
    }

    const trips = await prisma.booking.findMany({
      where,
      include: {
        cargo: true,
        vehicle: true,
        trip: true,
        customer: { select: { id: true, name: true, phone: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, trips);
  } catch (error) {
    next(error);
  }
};

export const getDriverTripById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const booking = await prisma.booking.findFirst({
      where: {
        id,
        driverId: userId,
      },
      include: {
        cargo: true,
        vehicle: true,
        trip: true,
        customer: { select: { id: true, name: true, phone: true } },
        payments: true,
      },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Trip not found');
      return;
    }

    ApiResponse.success(res, booking);
  } catch (error) {
    next(error);
  }
};

export const startDriverTrip = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const booking = await prisma.booking.findFirst({
      where: { id, driverId: userId },
      include: { trip: true },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Trip not found');
      return;
    }

    if (!['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED'].includes(booking.status)) {
      ApiResponse.badRequest(res, 'Trip cannot be started from its current booking status');
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const claim = await tx.booking.updateMany({
        where: {
          id,
          driverId: userId,
          status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED'] },
        },
        data: { status: 'IN_TRANSIT' },
      });
      if (claim.count !== 1) return null;

      if (booking.trip) {
        await tx.trip.updateMany({
          where: { id: booking.trip.id, status: { notIn: ['COMPLETED', 'DELIVERED'] } },
          data: {
            startedAt: booking.trip.startedAt || new Date(),
            status: 'IN_TRANSIT',
          },
        });
      }

      return tx.booking.findUnique({ where: { id } });
    });

    if (!updated) {
      ApiResponse.conflict(res, 'Trip state changed; refresh and try again');
      return;
    }

    await createNotification(
      booking.customerId,
      'Trip In Transit',
      `Your cargo for booking #${booking.bookingNumber} is now in transit!`,
      'TRIP'
    );

    ApiResponse.success(res, updated, 'Trip started successfully');
  } catch (error) {
    next(error);
  }
};

export const completeDriverTrip = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const booking = await prisma.booking.findFirst({
      where: { id, driverId: userId },
      include: { trip: true, vehicle: true },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Trip not found');
      return;
    }

    if (booking.status !== 'IN_TRANSIT') {
      ApiResponse.badRequest(res, 'Only an in-transit trip can be completed');
      return;
    }

    const completed = await prisma.$transaction(async (tx) => {
      const claim = await tx.booking.updateMany({
        where: { id, driverId: userId, status: 'IN_TRANSIT' },
        data: { status: 'DELIVERED' },
      });
      if (claim.count !== 1) return null;

      if (booking.trip) {
        await tx.trip.updateMany({
          where: { id: booking.trip.id, status: { notIn: ['COMPLETED', 'DELIVERED'] } },
          data: {
            completedAt: new Date(),
            status: 'COMPLETED',
            currentLatitude: booking.dropLatitude,
            currentLongitude: booking.dropLongitude,
            distanceTravelled: booking.distance,
          },
        });
      }

      if (booking.vehicleId) {
        await tx.vehicle.updateMany({
          where: { id: booking.vehicleId, ownerId: userId },
          data: { status: 'AVAILABLE' },
        });
      }

      await tx.driverProfile.update({
        where: { userId },
        data: {
          availabilityStatus: 'AVAILABLE',
          totalTrips: { increment: 1 },
        },
      });

      return tx.booking.findUnique({ where: { id } });
    });

    if (!completed) {
      ApiResponse.conflict(res, 'Trip state changed; refresh before completing');
      return;
    }

    await createNotification(
      booking.customerId,
      'Delivery Completed',
      `Your shipment #${booking.bookingNumber} has been delivered successfully!`,
      'TRIP'
    );

    ApiResponse.success(res, completed, 'Trip completed successfully');
  } catch (error) {
    next(error);
  }
};

export const updateDriverLocation = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { latitude, longitude, tripId } = updateLocationSchema.parse(req.body);

    if (tripId && req.user?.role !== 'ADMIN') {
      const assignedTrip = await prisma.trip.findFirst({
        where: {
          id: tripId,
          booking: { is: { driverId: userId } },
        },
        select: { id: true },
      });

      if (!assignedTrip) {
        ApiResponse.forbidden(res, 'You are not authorized to update this trip location');
        return;
      }
    }

    if (req.user?.role === 'DRIVER') {
      await prisma.driverProfile.update({
        where: { userId },
        data: {
          currentLatitude: latitude,
          currentLongitude: longitude,
        },
      });
    }

    if (tripId) {
      await prisma.trip.update({
        where: { id: tripId },
        data: {
          currentLatitude: latitude,
          currentLongitude: longitude,
        },
      });
    }

    ApiResponse.success(res, { latitude, longitude }, 'Location updated successfully');
  } catch (error) {
    next(error);
  }
};

export const updateAvailability = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const { availabilityStatus } = updateAvailabilitySchema.parse(req.body);

    const activeAssignment = await prisma.booking.findFirst({
      where: {
        driverId: userId,
        status: { in: ['CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
      },
      select: { id: true },
    });
    if (activeAssignment && availabilityStatus !== 'BUSY') {
      ApiResponse.conflict(res, 'Availability cannot be changed while you have an active booking');
      return;
    }

    const updated = await prisma.driverProfile.update({
      where: { userId },
      data: { availabilityStatus },
    });

    ApiResponse.success(res, updated, 'Availability status updated');
  } catch (error) {
    next(error);
  }
};

export const getDriverVehicles = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const vehicles = await prisma.vehicle.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: 'desc' },
    });
    ApiResponse.success(res, vehicles);
  } catch (error) {
    next(error);
  }
};

export const createDriverVehicle = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;
    const validatedData = createVehicleSchema.parse(req.body);

    const existing = await prisma.vehicle.findUnique({
      where: { registrationNumber: validatedData.registrationNumber.toUpperCase() },
    });

    if (existing) {
      ApiResponse.badRequest(res, 'A vehicle with this registration number already exists');
      return;
    }

    const vehicle = await prisma.vehicle.create({
      data: {
        ownerId: userId!,
        registrationNumber: validatedData.registrationNumber.toUpperCase(),
        vehicleType: validatedData.vehicleType,
        brand: validatedData.brand,
        model: validatedData.model,
        manufacturingYear: validatedData.manufacturingYear,
        capacity: validatedData.capacity,
        fuelType: validatedData.fuelType,
        insuranceExpiry: new Date(validatedData.insuranceExpiry),
        fitnessExpiry: new Date(validatedData.fitnessExpiry),
        imageUrl: validatedData.imageUrl || null,
        status: 'AVAILABLE',
      },
    });

    ApiResponse.success(res, vehicle, 'Vehicle registered successfully', 201);
  } catch (error) {
    next(error);
  }
};

export const updateDriverVehicle = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    const validatedData = updateVehicleSchema.parse(req.body);

    const vehicle = await prisma.vehicle.findFirst({
      where: { id, ownerId: userId },
    });

    if (!vehicle) {
      ApiResponse.notFound(res, 'Vehicle not found or unauthorized');
      return;
    }

    const updated = await prisma.vehicle.update({
      where: { id },
      data: {
        ...validatedData,
        registrationNumber: validatedData.registrationNumber?.toUpperCase(),
        insuranceExpiry: validatedData.insuranceExpiry
          ? new Date(validatedData.insuranceExpiry)
          : undefined,
        fitnessExpiry: validatedData.fitnessExpiry
          ? new Date(validatedData.fitnessExpiry)
          : undefined,
      },
    });

    ApiResponse.success(res, updated, 'Vehicle updated successfully');
  } catch (error) {
    next(error);
  }
};

export const deleteDriverVehicle = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;

    const vehicle = await prisma.vehicle.findFirst({
      where: { id, ownerId: userId },
    });

    if (!vehicle) {
      ApiResponse.notFound(res, 'Vehicle not found or unauthorized');
      return;
    }

    if (vehicle.status === 'ON_TRIP') {
      ApiResponse.badRequest(res, 'Cannot delete a vehicle that is currently on a trip');
      return;
    }

    await prisma.vehicle.delete({ where: { id } });
    ApiResponse.success(res, null, 'Vehicle deleted successfully');
  } catch (error) {
    next(error);
  }
};

export const getDriverEarnings = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const trips = await prisma.booking.findMany({
      where: {
        driverId: userId,
        status: 'DELIVERED',
      },
      include: {
        cargo: true,
        vehicle: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const totalEarnings = trips.reduce((acc, t) => acc + t.estimatedFare, 0);

    const dailyEarningsMap: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().split('T')[0];
      dailyEarningsMap[key] = 0;
    }

    trips.forEach((t) => {
      const dateKey = new Date(t.createdAt).toISOString().split('T')[0];
      if (dailyEarningsMap[dateKey] !== undefined) {
        dailyEarningsMap[dateKey] += t.estimatedFare;
      }
    });

    const dailyEarnings = Object.entries(dailyEarningsMap).map(([date, amount]) => ({
      date,
      amount,
    }));

    ApiResponse.success(res, {
      totalEarnings,
      completedTripsCount: trips.length,
      dailyEarnings,
      trips,
    });
  } catch (error) {
    next(error);
  }
};
