import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authMiddleware.js';
import { ApiResponse } from '../utils/apiResponse.js';

export const requireRole = (allowedRoles: string | string[]) => {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      ApiResponse.unauthorized(res, 'Authentication required');
      return;
    }

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    if (!roles.includes(req.user.role)) {
      ApiResponse.forbidden(
        res,
        `Access denied. Requires one of the following roles: ${roles.join(', ')}`
      );
      return;
    }

    next();
  };
};
