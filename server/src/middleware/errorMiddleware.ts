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

  const statusCode = Number.isInteger(err.statusCode) && err.statusCode >= 400 && err.statusCode < 500
    ? err.statusCode
    : 500;
  ApiResponse.error(
    res,
    statusCode === 500 ? 'An unexpected internal server error occurred' : err.message,
    statusCode
  );
};
