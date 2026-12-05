import prisma from '../prisma.js';

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: 'BOOKING' | 'PAYMENT' | 'TRIP' | 'SYSTEM' = 'SYSTEM'
) {
  try {
    return await prisma.notification.create({
      data: {
        userId,
        title,
        message,
        type,
      },
    });
  } catch (error) {
    console.error('Error creating notification:', error);
  }
}
