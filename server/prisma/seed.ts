import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Database seeding is disabled in production.');
  }

  console.log('🌱 Starting TruckFlow database seed...');

  // Clean existing tables in reverse order of foreign key dependency
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.trip.deleteMany();
  await prisma.cargo.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.driverProfile.deleteMany();
  await prisma.customerProfile.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Existing database records cleared.');

  // Password hashes
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const driverPassword = await bcrypt.hash('Driver@123', 10);
  const customerPassword = await bcrypt.hash('Customer@123', 10);

  // 1. Create Administrator
  const admin = await prisma.user.create({
    data: {
      name: 'System Administrator',
      email: 'admin@truckflow.com',
      phone: '+919876543210',
      passwordHash: adminPassword,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });
  console.log('✅ Admin user created: admin@truckflow.com');

  // 2. Create Drivers
  const driver1 = await prisma.user.create({
    data: {
      name: 'Rajesh Kumar',
      email: 'rajesh.kumar@truckflow.com',
      phone: '+919811223344',
      passwordHash: driverPassword,
      role: 'DRIVER',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      driverProfile: {
        create: {
          licenseNumber: 'DL-0420180019283',
          licenseExpiry: new Date('2028-12-31'),
          experience: 8,
          rating: 4.9,
          totalTrips: 142,
          availabilityStatus: 'AVAILABLE',
          verificationStatus: 'VERIFIED',
          currentLatitude: 28.5355,
          currentLongitude: 77.2603, // New Delhi
        },
      },
    },
  });

  const driver2 = await prisma.user.create({
    data: {
      name: 'Amit Singh',
      email: 'amit.singh@truckflow.com',
      phone: '+919822334455',
      passwordHash: driverPassword,
      role: 'DRIVER',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      driverProfile: {
        create: {
          licenseNumber: 'MH-1220190088219',
          licenseExpiry: new Date('2027-08-15'),
          experience: 6,
          rating: 4.8,
          totalTrips: 96,
          availabilityStatus: 'AVAILABLE',
          verificationStatus: 'VERIFIED',
          currentLatitude: 19.076,
          currentLongitude: 72.8777, // Mumbai
        },
      },
    },
  });

  const driver3 = await prisma.user.create({
    data: {
      name: 'Vikram Sharma',
      email: 'vikram.sharma@truckflow.com',
      phone: '+919833445566',
      passwordHash: driverPassword,
      role: 'DRIVER',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      driverProfile: {
        create: {
          licenseNumber: 'HR-2620210045123',
          licenseExpiry: new Date('2029-05-20'),
          experience: 3,
          rating: 5.0,
          totalTrips: 0,
          availabilityStatus: 'OFFLINE',
          verificationStatus: 'PENDING', // Waiting for admin approval!
          currentLatitude: 28.4595,
          currentLongitude: 77.0266, // Gurgaon
        },
      },
    },
  });
  console.log('✅ 3 Drivers created (2 Verified, 1 Pending).');

  // 3. Create Vehicles
  const vehicle1 = await prisma.vehicle.create({
    data: {
      ownerId: driver1.id,
      registrationNumber: 'DL 01 AB 1234',
      vehicleType: 'Mini Truck',
      brand: 'Tata',
      model: 'Ace Gold Diesel',
      manufacturingYear: 2022,
      capacity: 1.0,
      fuelType: 'Diesel',
      insuranceExpiry: new Date('2027-04-10'),
      fitnessExpiry: new Date('2027-04-10'),
      status: 'AVAILABLE',
      imageUrl: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?w=400&auto=format&fit=crop&q=80',
    },
  });

  const vehicle2 = await prisma.vehicle.create({
    data: {
      ownerId: driver1.id,
      registrationNumber: 'DL 01 CD 5678',
      vehicleType: 'Pickup',
      brand: 'Mahindra',
      model: 'Bolero Maxi Truck Plus',
      manufacturingYear: 2023,
      capacity: 1.8,
      fuelType: 'Diesel',
      insuranceExpiry: new Date('2028-02-28'),
      fitnessExpiry: new Date('2028-02-28'),
      status: 'AVAILABLE',
      imageUrl: 'https://images.unsplash.com/photo-1519003722824-194d4455a60c?w=400&auto=format&fit=crop&q=80',
    },
  });

  const vehicle3 = await prisma.vehicle.create({
    data: {
      ownerId: driver2.id,
      registrationNumber: 'MH 12 EF 9012',
      vehicleType: 'Light Truck',
      brand: 'Eicher',
      model: 'Pro 2049',
      manufacturingYear: 2021,
      capacity: 4.0,
      fuelType: 'Diesel',
      insuranceExpiry: new Date('2026-11-30'),
      fitnessExpiry: new Date('2026-11-30'),
      status: 'AVAILABLE',
      imageUrl: 'https://images.unsplash.com/photo-1586191582056-a6642137452f?w=400&auto=format&fit=crop&q=80',
    },
  });

  const vehicle4 = await prisma.vehicle.create({
    data: {
      ownerId: driver2.id,
      registrationNumber: 'MH 12 GH 3456',
      vehicleType: 'Medium Truck',
      brand: 'BharatBenz',
      model: '1617R Multi-Axle',
      manufacturingYear: 2022,
      capacity: 9.0,
      fuelType: 'Diesel',
      insuranceExpiry: new Date('2027-09-15'),
      fitnessExpiry: new Date('2027-09-15'),
      status: 'AVAILABLE',
      imageUrl: 'https://images.unsplash.com/photo-1559297434-fae8a1916a79?w=400&auto=format&fit=crop&q=80',
    },
  });

  const vehicle5 = await prisma.vehicle.create({
    data: {
      ownerId: driver3.id,
      registrationNumber: 'HR 26 JK 7890',
      vehicleType: 'Heavy Truck',
      brand: 'Volvo',
      model: 'FM 420 8x4 Puller',
      manufacturingYear: 2020,
      capacity: 18.0,
      fuelType: 'Diesel',
      insuranceExpiry: new Date('2027-01-20'),
      fitnessExpiry: new Date('2027-01-20'),
      status: 'AVAILABLE',
      imageUrl: 'https://images.unsplash.com/photo-1592838064575-70ed626d3a0e?w=400&auto=format&fit=crop&q=80',
    },
  });
  console.log('✅ 5 Vehicles seeded across categories.');

  // 4. Create Customers
  const customer1 = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'john.customer@example.com',
      phone: '+919988776655',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      customerProfile: {
        create: {
          businessName: 'Apex Global Logistics & Retail',
          address: 'Plot 45, Okhla Industrial Area Phase III',
          city: 'New Delhi',
          state: 'Delhi',
          pincode: '110020',
        },
      },
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: 'Priya Sharma',
      email: 'priya.logistics@example.com',
      phone: '+919977665544',
      passwordHash: customerPassword,
      role: 'CUSTOMER',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      customerProfile: {
        create: {
          businessName: 'Evergreen Organic Agro Exports',
          address: 'Tower B, Bandra Kurla Complex',
          city: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400051',
        },
      },
    },
  });
  console.log('✅ 2 Customers created with profiles.');

  // 5. Seed Bookings, Cargos, Trips, and Payments
  // Booking 1: In-Transit (Delhi to Noida)
  const booking1 = await prisma.booking.create({
    data: {
      bookingNumber: 'TF-2026-000124',
      customerId: customer1.id,
      driverId: driver1.id,
      vehicleId: vehicle1.id,
      pickupLocation: 'Okhla Phase III, New Delhi',
      pickupLatitude: 28.5355,
      pickupLongitude: 77.2603,
      dropLocation: 'Sector 62 Electronic City, Noida',
      dropLatitude: 28.628,
      dropLongitude: 77.3649,
      pickupDate: new Date(),
      pickupTime: '10:30 AM',
      distance: 24.5,
      estimatedFare: 1113,
      serviceFee: 57,
      totalAmount: 1170,
      status: 'IN_TRANSIT',
    },
  });

  await prisma.cargo.create({
    data: {
      bookingId: booking1.id,
      cargoType: 'Electronics',
      weight: 0.65, // tons
      description: 'Server racks, power distribution units, and network switches.',
      specialRequirements: 'Air suspension ride, waterproof tarp cover required.',
    },
  });

  await prisma.trip.create({
    data: {
      bookingId: booking1.id,
      startedAt: new Date(Date.now() - 45 * 60 * 1000), // 45 mins ago
      currentLatitude: 28.5818,
      currentLongitude: 77.3126, // Midway at Mayur Vihar
      distanceTravelled: 12.0,
      estimatedArrival: new Date(Date.now() + 30 * 60 * 1000), // 30 mins ahead
      status: 'IN_TRANSIT',
    },
  });

  await prisma.payment.create({
    data: {
      bookingId: booking1.id,
      transactionId: 'TF_TXN_98127391_8812',
      amount: 1170,
      currency: 'INR',
      paymentMethod: 'UPI',
      status: 'PAID',
      paidAt: new Date(Date.now() - 60 * 60 * 1000),
    },
  });

  // Booking 2: Delivered (Bhiwandi to Pune)
  const booking2 = await prisma.booking.create({
    data: {
      bookingNumber: 'TF-2026-000125',
      customerId: customer2.id,
      driverId: driver2.id,
      vehicleId: vehicle3.id,
      pickupLocation: 'Bhiwandi Logistics Hub, Mumbai',
      pickupLatitude: 19.2967,
      pickupLongitude: 73.0628,
      dropLocation: 'Chakan Industrial Zone, Pune',
      dropLatitude: 18.7606,
      dropLongitude: 73.8617,
      pickupDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      pickupTime: '06:00 AM',
      distance: 142.0,
      estimatedFare: 7364,
      serviceFee: 368,
      totalAmount: 7732,
      status: 'DELIVERED',
    },
  });

  await prisma.cargo.create({
    data: {
      bookingId: booking2.id,
      cargoType: 'Food',
      weight: 3.2,
      description: 'Packaged Organic Tea Cartons & Spices for export dispatch.',
      specialRequirements: 'Food safety grade handling, zero moisture guarantee.',
    },
  });

  await prisma.trip.create({
    data: {
      bookingId: booking2.id,
      startedAt: new Date(Date.now() - 20 * 60 * 60 * 1000),
      completedAt: new Date(Date.now() - 14 * 60 * 60 * 1000),
      currentLatitude: 18.7606,
      currentLongitude: 73.8617,
      distanceTravelled: 142.0,
      status: 'COMPLETED',
    },
  });

  await prisma.payment.create({
    data: {
      bookingId: booking2.id,
      transactionId: 'TF_TXN_51290311_4491',
      amount: 7732,
      currency: 'INR',
      paymentMethod: 'CARD',
      status: 'PAID',
      paidAt: new Date(Date.now() - 22 * 60 * 60 * 1000),
    },
  });

  // Booking 3: Pending Driver Dispatch (Manesar to Neemrana)
  const booking3 = await prisma.booking.create({
    data: {
      bookingNumber: 'TF-2026-000126',
      customerId: customer1.id,
      pickupLocation: 'IMT Manesar Sector 8, Gurgaon',
      pickupLatitude: 28.366,
      pickupLongitude: 76.9298,
      dropLocation: 'Neemrana Japanese Industrial Zone, Rajasthan',
      dropLatitude: 27.9866,
      dropLongitude: 76.3861,
      pickupDate: new Date(Date.now() + 12 * 60 * 60 * 1000),
      pickupTime: '02:00 PM',
      distance: 82.0,
      estimatedFare: 3424,
      serviceFee: 171,
      totalAmount: 3595,
      status: 'PENDING',
    },
  });

  await prisma.cargo.create({
    data: {
      bookingId: booking3.id,
      cargoType: 'Industrial Equipment',
      weight: 1.4,
      description: 'Automotive gearbox casings and CNC tooling blocks.',
      specialRequirements: 'Strap and ratchet securing required.',
    },
  });

  await prisma.trip.create({
    data: {
      bookingId: booking3.id,
      currentLatitude: 28.366,
      currentLongitude: 76.9298,
      status: 'SCHEDULED',
    },
  });

  await prisma.payment.create({
    data: {
      bookingId: booking3.id,
      transactionId: 'TF_TXN_77491023_1120',
      amount: 3595,
      currency: 'INR',
      paymentMethod: 'CASH_ON_DELIVERY',
      status: 'PENDING',
    },
  });

  // Booking 4: Confirmed upcoming (Nhava Sheva to Vapi)
  const booking4 = await prisma.booking.create({
    data: {
      bookingNumber: 'TF-2026-000127',
      customerId: customer2.id,
      driverId: driver2.id,
      vehicleId: vehicle4.id,
      pickupLocation: 'JNPT Port Terminal, Nhava Sheva',
      pickupLatitude: 18.9499,
      pickupLongitude: 72.9515,
      dropLocation: 'GIDC Industrial Estate, Vapi, Gujarat',
      dropLatitude: 20.3712,
      dropLongitude: 72.9097,
      pickupDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      pickupTime: '08:00 AM',
      distance: 188.0,
      estimatedFare: 13104,
      serviceFee: 655,
      totalAmount: 13759,
      status: 'CONFIRMED',
    },
  });

  await prisma.cargo.create({
    data: {
      bookingId: booking4.id,
      cargoType: 'General Goods',
      weight: 7.5,
      description: 'Textile spinning spools and polyester yarn rolls.',
    },
  });

  await prisma.trip.create({
    data: {
      bookingId: booking4.id,
      currentLatitude: 18.9499,
      currentLongitude: 72.9515,
      status: 'SCHEDULED',
    },
  });

  await prisma.payment.create({
    data: {
      bookingId: booking4.id,
      transactionId: 'TF_TXN_33918201_9901',
      amount: 13759,
      currency: 'INR',
      paymentMethod: 'NET_BANKING',
      status: 'PAID',
      paidAt: new Date(),
    },
  });

  console.log('✅ 4 Sample Bookings with Cargo, Trips & Payments seeded.');

  // 6. Notifications
  await prisma.notification.createMany({
    data: [
      {
        userId: customer1.id,
        title: 'Shipment in Transit',
        message: 'Your booking #TF-2026-000124 is currently en route with driver Rajesh Kumar.',
        type: 'TRIP',
        isRead: false,
      },
      {
        userId: customer2.id,
        title: 'Delivery Confirmed',
        message: 'Shipment #TF-2026-000125 was delivered successfully at Chakan, Pune.',
        type: 'TRIP',
        isRead: true,
      },
      {
        userId: driver1.id,
        title: 'Trip Dispatched',
        message: 'You started trip #TF-2026-000124 from Okhla to Noida Sector 62.',
        type: 'TRIP',
        isRead: true,
      },
      {
        userId: admin.id,
        title: 'New Driver Pending Approval',
        message: 'Driver Vikram Sharma has submitted verification documents for review.',
        type: 'SYSTEM',
        isRead: false,
      },
    ],
  });

  // 7. Audit Logs
  await prisma.auditLog.createMany({
    data: [
      {
        adminId: admin.id,
        action: 'Driver verified',
        entity: 'DRIVER',
        entityId: driver1.id,
        details: JSON.stringify({ driverName: 'Rajesh Kumar', license: 'DL-0420180019283' }),
      },
      {
        adminId: admin.id,
        action: 'Driver verified',
        entity: 'DRIVER',
        entityId: driver2.id,
        details: JSON.stringify({ driverName: 'Amit Singh', license: 'MH-1220190088219' }),
      },
      {
        adminId: admin.id,
        action: 'Vehicle added',
        entity: 'VEHICLE',
        entityId: vehicle4.id,
        details: JSON.stringify({ regNo: 'MH 12 GH 3456', type: 'Medium Truck', capacity: '9T' }),
      },
      {
        adminId: admin.id,
        action: 'Platform initialized',
        entity: 'SYSTEM',
        entityId: 'SYSTEM_INIT',
        details: JSON.stringify({ version: '1.0.0', environment: 'production-ready' }),
      },
    ],
  });

  console.log('✅ Notifications & Audit Logs seeded.');
  console.log('\n===============================================');
  console.log('🎉 Database seeding complete!');
  console.log('===============================================');
  console.log('👤 Admin:    admin@truckflow.com / Admin@123');
  console.log('🚛 Driver 1: rajesh.kumar@truckflow.com / Driver@123 (Verified, 4.9★)');
  console.log('🚛 Driver 2: amit.singh@truckflow.com / Driver@123 (Verified, 4.8★)');
  console.log('🚛 Driver 3: vikram.sharma@truckflow.com / Driver@123 (Pending Verification)');
  console.log('📦 Customer: john.customer@example.com / Customer@123');
  console.log('📦 Customer: priya.logistics@example.com / Customer@123');
  console.log('===============================================\n');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
