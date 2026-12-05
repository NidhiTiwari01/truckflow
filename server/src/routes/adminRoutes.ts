import { Router } from 'express';
import {
  getAdminDashboard,
  getPendingDrivers,
  verifyDriver,
  getAllFleet,
  updateVehicleStatus,
  getAllBookings,
  updateBookingStatusAdmin,
  getAllUsers,
  updateUserStatus,
  getAuditLogs,
} from '../controllers/adminController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate);
router.use(requireRole('ADMIN'));

router.get('/dashboard', getAdminDashboard);
router.get('/drivers/pending', getPendingDrivers);
router.put('/drivers/:id/verify', verifyDriver);
router.get('/fleet', getAllFleet);
router.put('/fleet/:id/status', updateVehicleStatus);
router.get('/bookings', getAllBookings);
router.put('/bookings/:id/status', updateBookingStatusAdmin);
router.get('/users', getAllUsers);
router.put('/users/:id/status', updateUserStatus);
router.get('/audit-logs', getAuditLogs);

export default router;
