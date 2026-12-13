import { Router } from 'express';
import {
  getTripById,
  getTripLocation,
  simulateTripStep,
} from '../controllers/tripController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

// All trip and location data is private to authenticated booking participants.
router.use(authenticate);
router.get('/:id/location', getTripLocation);
router.get('/:id', getTripById);
router.post('/:id/simulate-step', simulateTripStep);

export default router;
