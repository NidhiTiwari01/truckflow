import { Router } from 'express';
import {
  getCustomerProfile,
  updateCustomerProfile,
  getCustomerDashboard,
} from '../controllers/customerController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate);
router.use(requireRole(['CUSTOMER', 'ADMIN']));

router.get('/profile', getCustomerProfile);
router.put('/profile', updateCustomerProfile);
router.get('/dashboard', getCustomerDashboard);

export default router;
