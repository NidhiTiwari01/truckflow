export type UserRole = 'CUSTOMER' | 'DRIVER' | 'ADMIN';

export type AvailabilityStatus = 'AVAILABLE' | 'BUSY' | 'OFFLINE';
export type VerificationStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type VehicleStatus = 'AVAILABLE' | 'ON_TRIP' | 'MAINTENANCE' | 'INACTIVE';
export type BookingStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'DRIVER_ASSIGNED'
  | 'DRIVER_ARRIVED'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'CANCELLED';

export type TripStatus =
  | 'SCHEDULED'
  | 'EN_ROUTE_PICKUP'
  | 'AT_PICKUP'
  | 'IN_TRANSIT'
  | 'DELIVERED'
  | 'COMPLETED';

export type PaymentStatus = 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
export type PaymentMethod = 'UPI' | 'CARD' | 'NET_BANKING' | 'CASH_ON_DELIVERY';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  isActive: boolean;
  createdAt: string;
  profile?: CustomerProfile | DriverProfile;
}

export interface CustomerProfile {
  id: string;
  userId: string;
  businessName?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
}

export interface DriverProfile {
  id: string;
  userId: string;
  licenseNumber: string;
  licenseExpiry: string;
  experience: number;
  rating: number;
  totalTrips: number;
  availabilityStatus: AvailabilityStatus;
  verificationStatus: VerificationStatus;
  currentLatitude?: number;
  currentLongitude?: number;
}

export interface Vehicle {
  id: string;
  ownerId: string;
  registrationNumber: string;
  vehicleType: string;
  brand: string;
  model: string;
  manufacturingYear: number;
  capacity: number; // in tons
  fuelType: string;
  insuranceExpiry: string;
  fitnessExpiry: string;
  status: VehicleStatus;
  imageUrl?: string;
  owner?: {
    id: string;
    name: string;
    phone: string;
    avatar?: string;
    driverProfile?: DriverProfile;
  };
}

export interface Cargo {
  id: string;
  bookingId: string;
  cargoType: string;
  weight: number;
  description?: string;
  specialRequirements?: string;
}

export interface Trip {
  id: string;
  bookingId: string;
  startedAt?: string;
  completedAt?: string;
  currentLatitude: number;
  currentLongitude: number;
  estimatedArrival?: string;
  distanceTravelled: number;
  status: TripStatus;
}

export interface Payment {
  id: string;
  bookingId: string;
  transactionId: string;
  amount: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: PaymentStatus;
  paidAt?: string;
  createdAt: string;
  booking?: {
    bookingNumber: string;
    pickupLocation: string;
    dropLocation: string;
    status: BookingStatus;
  };
}

export interface Booking {
  id: string;
  bookingNumber: string;
  customerId: string;
  driverId?: string;
  vehicleId?: string;
  pickupLocation: string;
  pickupLatitude: number;
  pickupLongitude: number;
  dropLocation: string;
  dropLatitude: number;
  dropLongitude: number;
  pickupDate: string;
  pickupTime: string;
  distance: number;
  estimatedFare: number;
  serviceFee: number;
  totalAmount: number;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  cargo?: Cargo;
  vehicle?: Vehicle;
  trip?: Trip;
  payments?: Payment[];
  customer?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    customerProfile?: CustomerProfile;
  };
  driver?: {
    id: string;
    name: string;
    email: string;
    phone: string;
    avatar?: string;
    driverProfile?: DriverProfile;
  };
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'BOOKING' | 'PAYMENT' | 'TRIP' | 'SYSTEM';
  isRead: boolean;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  adminId?: string;
  action: string;
  entity: string;
  entityId: string;
  details?: string;
  createdAt: string;
  admin?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: any;
}
