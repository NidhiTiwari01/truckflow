import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { generateTransactionId } from '../utils/bookingNumber.js';
import { createNotification } from '../services/notificationService.js';

export const getMyPayments = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = req.user?.userId;

    const payments = await prisma.payment.findMany({
      where: {
        booking: { customerId: userId },
      },
      include: {
        booking: {
          select: {
            bookingNumber: true,
            pickupLocation: true,
            dropLocation: true,
            status: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    ApiResponse.success(res, payments);
  } catch (error) {
    next(error);
  }
};

export const createCheckoutSession = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { bookingId, paymentMethod = 'UPI' } = req.body;

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Booking not found');
      return;
    }

    const transactionId = generateTransactionId('TF');

    // Create or find payment record
    const payment = await prisma.payment.create({
      data: {
        bookingId: booking.id,
        transactionId,
        amount: booking.totalAmount,
        currency: 'INR',
        paymentMethod,
        status: 'PENDING',
      },
    });

    // Simulated Gateway session object (Razorpay/Stripe mock)
    const session = {
      gatewaySessionId: `cs_test_${transactionId}`,
      transactionId,
      paymentId: payment.id,
      amount: booking.totalAmount,
      currency: 'INR',
      merchantName: 'TruckFlow Logistics Pvt Ltd',
      customerEmail: req.user?.email,
      description: `Payment for Booking #${booking.bookingNumber}`,
      keyId: 'rzp_mock_live_truckflow2026',
    };

    ApiResponse.success(res, session, 'Payment session initialized');
  } catch (error) {
    next(error);
  }
};

export const verifyPayment = async (
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) => {
  try {
    const { transactionId, paymentMethod, status = 'PAID' } = req.body;

    const payment = await prisma.payment.findUnique({
      where: { transactionId },
      include: { booking: true },
    });

    if (!payment) {
      ApiResponse.notFound(res, 'Payment record not found');
      return;
    }

    const isSuccess = status === 'PAID';

    const updatedPayment = await prisma.$transaction(async (tx) => {
      const p = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: isSuccess ? 'PAID' : 'FAILED',
          paidAt: isSuccess ? new Date() : null,
          paymentMethod: paymentMethod || payment.paymentMethod,
        },
      });

      if (isSuccess && payment.booking.status === 'PENDING') {
        await tx.booking.update({
          where: { id: payment.bookingId },
          data: { status: 'CONFIRMED' },
        });
      }

      return p;
    });

    if (isSuccess) {
      await createNotification(
        payment.booking.customerId,
        'Payment Received',
        `Payment of ₹${payment.amount} for booking #${payment.booking.bookingNumber} was successful.`,
        'PAYMENT'
      );
    }

    ApiResponse.success(
      res,
      updatedPayment,
      isSuccess ? 'Payment verified successfully' : 'Payment marked as failed'
    );
  } catch (error) {
    next(error);
  }
};
