import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { createBookingSchema } from '../validators/bookingValidators.js';
import { generateBookingNumber, generateTransactionId } from '../utils/bookingNumber.js';
import { calculateFare } from '../utils/fareEngine.js';
import { createNotification } from '../services/notificationService.js';

export const createBooking = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const customerId = req.user?.userId;
    if (req.user?.role !== 'CUSTOMER') {
      ApiResponse.forbidden(res, 'Only customer accounts can create bookings');
      return;
    }
    const validatedData = createBookingSchema.parse(req.body);

    // Calculate fare
    const fare = calculateFare({
      distanceKm: validatedData.distance,
      vehicleType: validatedData.vehicleType,
      cargoWeightTons: validatedData.cargo.weight,
    });

    const bookingNumber = generateBookingNumber();

    // Check if a specific vehicle was selected or auto-match
    let driverId: string | undefined = undefined;
    let vehicleId: string | undefined = validatedData.vehicleId;

    if (vehicleId) {
      const selectedVehicle = await prisma.vehicle.findUnique({
        where: { id: vehicleId },
        include: { owner: true },
      });
      if (!selectedVehicle || selectedVehicle.status !== 'AVAILABLE') {
        ApiResponse.badRequest(res, 'Selected vehicle is unavailable');
        return;
      }
      const driverProfile = await prisma.driverProfile.findUnique({
        where: { userId: selectedVehicle.ownerId },
        select: { verificationStatus: true, availabilityStatus: true },
      });
      if (
        !driverProfile ||
        driverProfile.verificationStatus !== 'VERIFIED' ||
        driverProfile.availabilityStatus !== 'AVAILABLE'
      ) {
        ApiResponse.badRequest(res, 'Selected vehicle owner is not an available verified driver');
        return;
      }
      driverId = selectedVehicle.ownerId;
    } else {
      // Auto-assign first available verified driver with suitable vehicle type
      const matchedVehicle = await prisma.vehicle.findFirst({
        where: {
          vehicleType: validatedData.vehicleType,
          status: 'AVAILABLE',
          owner: {
            driverProfile: {
              availabilityStatus: 'AVAILABLE',
              verificationStatus: 'VERIFIED',
            },
          },
        },
        include: { owner: true },
      });

      if (matchedVehicle) {
        vehicleId = matchedVehicle.id;
        driverId = matchedVehicle.ownerId;
      }
    }

    const bookingStatus = driverId ? 'CONFIRMED' : 'PENDING';

    const result = await prisma.$transaction(async (tx) => {
      if (vehicleId && driverId) {
        const vehicleClaim = await tx.vehicle.updateMany({
          where: { id: vehicleId, ownerId: driverId, status: 'AVAILABLE' },
          data: { status: 'ON_TRIP' },
        });
        if (vehicleClaim.count !== 1) {
          throw new Error('BOOKING_VEHICLE_UNAVAILABLE');
        }

        const driverClaim = await tx.driverProfile.updateMany({
          where: {
            userId: driverId,
            verificationStatus: 'VERIFIED',
            availabilityStatus: 'AVAILABLE',
          },
          data: { availabilityStatus: 'BUSY' },
        });
        if (driverClaim.count !== 1) {
          throw new Error('BOOKING_DRIVER_UNAVAILABLE');
        }
      }

      const booking = await tx.booking.create({
        data: {
          bookingNumber,
          customerId: customerId!,
          driverId,
          vehicleId,
          pickupLocation: validatedData.pickupLocation,
          pickupLatitude: validatedData.pickupLatitude,
          pickupLongitude: validatedData.pickupLongitude,
          dropLocation: validatedData.dropLocation,
          dropLatitude: validatedData.dropLatitude,
          dropLongitude: validatedData.dropLongitude,
          pickupDate: new Date(validatedData.pickupDate),
          pickupTime: validatedData.pickupTime,
          distance: validatedData.distance,
          estimatedFare: fare.baseFare + fare.distanceFare + fare.weightSurcharge,
          serviceFee: fare.serviceFee,
          totalAmount: fare.totalAmount,
          status: bookingStatus,
        },
      });

      const cargo = await tx.cargo.create({
        data: {
          bookingId: booking.id,
          cargoType: validatedData.cargo.cargoType,
          weight: validatedData.cargo.weight,
          description: validatedData.cargo.description || null,
          specialRequirements: validatedData.cargo.specialRequirements || null,
        },
      });

      const trip = await tx.trip.create({
        data: {
          bookingId: booking.id,
          currentLatitude: validatedData.pickupLatitude,
          currentLongitude: validatedData.pickupLongitude,
          status: 'SCHEDULED',
        },
      });

      const payment = await tx.payment.create({
        data: {
          bookingId: booking.id,
          transactionId: generateTransactionId('TF'),
          amount: fare.totalAmount,
          currency: 'INR',
          paymentMethod: validatedData.paymentMethod,
          status: 'PENDING',
          paidAt: null,
        },
      });

      return { booking, cargo, trip, payment };
    });

    await createNotification(
      customerId!,
      'Booking Created',
      `Your booking #${bookingNumber} has been received and confirmed.`,
      'BOOKING'
    );

    if (driverId) {
      await createNotification(
        driverId,
        'New Trip Assigned',
        `You have been assigned booking #${bookingNumber} from ${validatedData.pickupLocation} to ${validatedData.dropLocation}.`,
        'TRIP'
      );
    }

    ApiResponse.success(res, result, 'Booking created successfully', 201);
  } catch (error) {
    if (error instanceof Error && ['BOOKING_VEHICLE_UNAVAILABLE', 'BOOKING_DRIVER_UNAVAILABLE'].includes(error.message)) {
      ApiResponse.conflict(res, 'The selected vehicle or driver was just assigned. Please refresh and try again.');
      return;
    }
    next(error);
  }
};

export const getMyBookings = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const customerId = req.user?.userId;
    const { status } = req.query;

    const where: any = { customerId };
    if (status && typeof status === 'string') {
      where.status = status;
    }

    const bookings = await prisma.booking.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        cargo: true,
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
        driver: {
          select: {
            id: true,
            name: true,
            phone: true,
            avatar: true,
            driverProfile: {
              select: {
                rating: true,
                totalTrips: true,
                verificationStatus: true,
              },
            },
          },
        },
        trip: true,
        payments: true,
      },
    });

    ApiResponse.success(res, bookings);
  } catch (error) {
    next(error);
  }
};

export const getBookingById = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: {
        cargo: true,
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
        customer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            customerProfile: {
              select: {
                businessName: true,
                city: true,
                state: true,
              },
            },
          },
        },
        driver: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            avatar: true,
            driverProfile: {
              select: {
                rating: true,
                totalTrips: true,
                verificationStatus: true,
              },
            },
          },
        },
        trip: true,
        payments: true,
      },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Booking not found');
      return;
    }

    if (
      userRole !== 'ADMIN' &&
      booking.customerId !== userId &&
      booking.driverId !== userId
    ) {
      ApiResponse.forbidden(res, 'You are not authorized to view this booking');
      return;
    }

    ApiResponse.success(res, booking);
  } catch (error) {
    next(error);
  }
};

export const cancelBooking = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const id = req.params.id as string;
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    const booking = await prisma.booking.findUnique({
      where: { id },
      include: { vehicle: true },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Booking not found');
      return;
    }

    if (userRole !== 'ADMIN' && booking.customerId !== userId) {
      ApiResponse.forbidden(res, 'You are not authorized to cancel this booking');
      return;
    }

    if (['IN_TRANSIT', 'DELIVERED'].includes(booking.status)) {
      ApiResponse.badRequest(res, 'Cannot cancel a booking that is in transit or delivered');
      return;
    }
    if (booking.status === 'CANCELLED') {
      ApiResponse.badRequest(res, 'Booking is already cancelled');
      return;
    }

    const updatedBooking = await prisma.$transaction(async (tx) => {
      const claim = await tx.booking.updateMany({
        where: { id, status: booking.status },
        data: { status: 'CANCELLED' },
      });
      if (claim.count !== 1) return null;

      if (booking.vehicleId && booking.driverId) {
        await tx.vehicle.updateMany({
          where: { id: booking.vehicleId, ownerId: booking.driverId, status: 'ON_TRIP' },
          data: { status: 'AVAILABLE' },
        });
        const otherActiveBooking = await tx.booking.findFirst({
          where: {
            id: { not: id },
            driverId: booking.driverId,
            status: { in: ['PENDING', 'CONFIRMED', 'DRIVER_ASSIGNED', 'DRIVER_ARRIVED', 'IN_TRANSIT'] },
          },
          select: { id: true },
        });

        if (!otherActiveBooking) {
          await tx.driverProfile.updateMany({
            where: { userId: booking.driverId, availabilityStatus: 'BUSY' },
            data: { availabilityStatus: 'AVAILABLE' },
          });
        }
      }

      await tx.payment.updateMany({
        where: { bookingId: id, status: 'PAID' },
        data: { status: 'REFUNDED' },
      });

      return tx.booking.findUnique({ where: { id } });
    });

    if (!updatedBooking) {
      ApiResponse.conflict(res, 'Booking state changed; refresh and try again');
      return;
    }

    await createNotification(
      booking.customerId,
      'Booking Cancelled',
      `Your booking #${booking.bookingNumber} has been cancelled.`,
      'BOOKING'
    );

    if (booking.driverId) {
      await createNotification(
        booking.driverId,
        'Booking Cancelled',
        `Booking #${booking.bookingNumber} was cancelled by customer.`,
        'BOOKING'
      );
    }

    ApiResponse.success(res, updatedBooking, 'Booking cancelled successfully');
  } catch (error) {
    next(error);
  }
};

export const trackPublicBooking = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const bookingNumber = (req.params.bookingNumber as string).toUpperCase();
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    const booking = await prisma.booking.findUnique({
      where: { bookingNumber },
      include: {
        cargo: { select: { cargoType: true, weight: true } },
        vehicle: {
          select: {
            brand: true,
            model: true,
            vehicleType: true,
          },
        },
        driver: { select: { name: true } },
        trip: {
          select: {
            status: true,
            distanceTravelled: true,
            estimatedArrival: true,
            currentLatitude: true,
            currentLongitude: true,
          },
        },
      },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Booking not found');
      return;
    }

    if (
      userRole !== 'ADMIN' &&
      booking.customerId !== userId &&
      booking.driverId !== userId
    ) {
      ApiResponse.forbidden(res, 'You are not authorized to track this booking');
      return;
    }

    ApiResponse.success(res, booking);
  } catch (error) {
    next(error);
  }
};
