import { Router } from 'express';
import {
  getAvailableTrucks,
  getTruckById,
  estimateFareController,
} from '../controllers/truckController.js';

const router = Router();

router.get('/available', getAvailableTrucks);
router.post('/estimate', estimateFareController);
router.get('/:id', getTruckById);

export default router;
