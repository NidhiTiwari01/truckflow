import { Response, NextFunction } from 'express';
import prisma from '../prisma.js';
import { ApiResponse } from '../utils/apiResponse.js';
import { AuthenticatedRequest } from '../middleware/authMiddleware.js';
import { generateTransactionId } from '../utils/bookingNumber.js';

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
    const userId = req.user?.userId;

    if (typeof bookingId !== 'string' || !bookingId.trim()) {
      ApiResponse.badRequest(res, 'A valid bookingId is required');
      return;
    }

    const allowedMethods = ['UPI', 'CARD', 'NET_BANKING', 'CASH_ON_DELIVERY'];
    if (!allowedMethods.includes(paymentMethod)) {
      ApiResponse.badRequest(res, 'Unsupported payment method');
      return;
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      ApiResponse.notFound(res, 'Booking not found');
      return;
    }

    if (booking.customerId !== userId) {
      ApiResponse.forbidden(res, 'You are not authorized to pay for this booking');
      return;
    }

    const transactionId = generateTransactionId('TF');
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

    // This project has no payment-provider integration. Never represent a
    // mock checkout as a real gateway session or a completed payment.
    ApiResponse.success(res, {
      transactionId,
      paymentId: payment.id,
      amount: payment.amount,
      currency: payment.currency,
      status: payment.status,
      mode: 'DEMO_ONLY',
    }, 'Demo payment record created; no money was charged');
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
