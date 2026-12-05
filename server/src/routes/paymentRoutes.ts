import { Router } from 'express';
import {
  getMyPayments,
  createCheckoutSession,
  verifyPayment,
} from '../controllers/paymentController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/my', getMyPayments);
router.post('/checkout', createCheckoutSession);
router.post('/verify', verifyPayment);

export default router;
