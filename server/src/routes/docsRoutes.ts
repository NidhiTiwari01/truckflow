import { Router, Request, Response } from 'express';

const router = Router();

const apiDocsSpec = {
  openapi: '3.0.0',
  info: {
    title: 'TruckFlow REST API',
    version: '1.0.0',
    description:
      'Digital Truck Booking & Fleet Management Platform API. Connects Customers, Drivers, and Administrators.',
  },
  servers: [{ url: 'http://localhost:5000/api', description: 'Development Server' }],
  components: {
    securitySchemes: {
      BearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        summary: 'Register new customer or driver',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['name', 'email', 'phone', 'password', 'role'],
                properties: {
                  name: { type: 'string' },
                  email: { type: 'string' },
                  phone: { type: 'string' },
                  password: { type: 'string' },
                  role: { type: 'string', enum: ['CUSTOMER', 'DRIVER'] },
                },
              },
            },
          },
        },
        responses: { 201: { description: 'Registration successful' } },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Log in and obtain JWT access & refresh tokens',
        requestBody: {
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['email', 'password'],
                properties: {
                  email: { type: 'string' },
                  password: { type: 'string' },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Tokens issued' } },
      },
    },
    '/bookings': {
      post: {
        summary: 'Create a new cargo booking',
        security: [{ BearerAuth: [] }],
        responses: { 201: { description: 'Booking created with tracking ID' } },
      },
      get: {
        summary: 'List current user bookings',
        security: [{ BearerAuth: [] }],
      },
    },
    '/trucks/available': {
      get: {
        summary: 'Find available verified trucks by vehicle type and weight capacity',
        parameters: [
          { name: 'vehicleType', in: 'query', schema: { type: 'string' } },
          { name: 'minCapacity', in: 'query', schema: { type: 'number' } },
        ],
      },
    },
    '/driver/dashboard': {
      get: {
        summary: 'Get driver active state, earnings, and fleet details',
        security: [{ BearerAuth: [] }],
      },
    },
    '/admin/dashboard': {
      get: {
        summary: 'Get system-wide KPIs, fleet utilization, and financial revenue',
        security: [{ BearerAuth: [] }],
      },
    },
  },
};

router.get('/', (req: Request, res: Response) => {
  res.json(apiDocsSpec);
});

export default router;
