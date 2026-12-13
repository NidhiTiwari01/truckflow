import { Request, Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { calculateFare } from '../utils/fareEngine.js';

export const getAvailableTrucks = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { vehicleType, minCapacity, maxCapacity } = req.query;

    const where: any = {
      status: 'AVAILABLE',
      owner: {
        driverProfile: {
          verificationStatus: 'VERIFIED',
          availabilityStatus: 'AVAILABLE',
        },
      },
    };

    if (vehicleType && typeof vehicleType === 'string') {
      where.vehicleType = vehicleType;
    }

    if (minCapacity) {
      where.capacity = { gte: parseFloat(minCapacity as string) };
    }

    if (maxCapacity) {
      where.capacity = {
        ...(where.capacity || {}),
        lte: parseFloat(maxCapacity as string),
      };
    }

    const trucks = await prisma.vehicle.findMany({
      where,
      select: {
        id: true,
        vehicleType: true,
        brand: true,
        model: true,
        manufacturingYear: true,
        capacity: true,
        fuelType: true,
        status: true,
        imageUrl: true,
        owner: {
          select: {
            name: true,
            avatar: true,
            driverProfile: {
              select: {
                rating: true,
                totalTrips: true,
              },
            },
          },
        },
      },
      orderBy: { capacity: 'asc' },
    });

    ApiResponse.success(res, trucks);
  } catch (error) {
    next(error);
  }
};

export const getTruckById = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const id = req.params.id as string;

    const truck = await prisma.vehicle.findUnique({
      where: { id },
      select: {
        id: true,
        vehicleType: true,
        brand: true,
        model: true,
        manufacturingYear: true,
        capacity: true,
        fuelType: true,
        status: true,
        imageUrl: true,
        owner: {
          select: {
            name: true,
            avatar: true,
            driverProfile: {
              select: {
                rating: true,
                totalTrips: true,
              },
            },
          },
        },
      },
    });

    if (!truck) {
      ApiResponse.notFound(res, 'Truck not found');
      return;
    }

    ApiResponse.success(res, truck);
  } catch (error) {
    next(error);
  }
};

export const estimateFareController = (req: Request, res: Response) => {
  try {
    const { distanceKm, vehicleType, cargoWeightTons } = req.body;

    if (!distanceKm || !vehicleType || cargoWeightTons === undefined) {
      ApiResponse.badRequest(res, 'Missing required fields for fare estimation');
      return;
    }

    const estimate = calculateFare({
      distanceKm: parseFloat(distanceKm),
      vehicleType: String(vehicleType),
      cargoWeightTons: parseFloat(cargoWeightTons),
    });

    ApiResponse.success(res, estimate);
  } catch (error) {
    ApiResponse.badRequest(res, 'Failed to calculate fare estimate');
  }
};
