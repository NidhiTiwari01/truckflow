import { Router } from 'express';
import {
  getTripById,
  getTripLocation,
  simulateTripStep,
} from '../controllers/tripController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// Location can be queried publicly for tracking
router.get('/:id/location', getTripLocation);

// Authenticated routes
router.use(authenticate);
router.get('/:id', getTripById);
router.post('/:id/simulate-step', simulateTripStep);

export default router;
