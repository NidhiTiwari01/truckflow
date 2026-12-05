import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { ApiResponse } from '../utils/apiResponse.js';

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  console.error('[Error Middleware]:', err);

  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    ApiResponse.badRequest(res, 'Validation failed', formattedErrors);
    return;
  }

  if (err.name === 'PrismaClientKnownRequestError') {
    if (err.code === 'P2002') {
      ApiResponse.badRequest(res, 'A record with this value already exists.');
      return;
    }
    if (err.code === 'P2025') {
      ApiResponse.notFound(res, 'Record not found in database.');
      return;
    }
  }

  ApiResponse.error(
    res,
    err.message || 'An unexpected internal server error occurred',
    err.statusCode || 500
  );
};
