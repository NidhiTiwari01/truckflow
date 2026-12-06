import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { config } from './config/index.js';
import { errorHandler } from './middleware/errorMiddleware.js';

// Route imports
import authRoutes from './routes/authRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import driverRoutes from './routes/driverRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import truckRoutes from './routes/truckRoutes.js';
import tripRoutes from './routes/tripRoutes.js';
import paymentRoutes from './routes/paymentRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
import docsRoutes from './routes/docsRoutes.js';

export const createApp = (): Express => {
  const app = express();

  // Middleware
  app.use(
    cors({
      origin: config.clientUrl,
      credentials: true,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
    })
  );
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Root welcome handler
  app.get('/', (req: Request, res: Response) => {
    res.json({
      message: 'TruckFlow Logistics API Server is running',
      version: '1.0.0',
      frontendUrl: config.clientUrl,
      docsUrl: 'http://localhost:5000/api/docs',
      healthUrl: 'http://localhost:5000/health',
    });
  });

  // Health checks
  app.get(['/health', '/api/health'], (req: Request, res: Response) => {
    res.json({
      status: 'healthy',
      app: 'TruckFlow Logistics API',
      timestamp: new Date().toISOString(),
    });
  });

  // Mount API endpoints
  app.use('/api/auth', authRoutes);
  app.use('/api/customers', customerRoutes);
  app.use('/api/bookings', bookingRoutes);
  app.use('/api/driver', driverRoutes);
  app.use('/api/admin', adminRoutes);
  app.use('/api/trucks', truckRoutes);
  app.use('/api/trips', tripRoutes);
  app.use('/api/payments', paymentRoutes);
  app.use('/api/notifications', notificationRoutes);
  app.use('/api/docs', docsRoutes);

  // Global error handler
  app.use(errorHandler);

  return app;
};

export default createApp;
