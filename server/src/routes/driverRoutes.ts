import { Router } from 'express';
import {
  getDriverDashboard,
  getDriverRequests,
  acceptBookingRequest,
  rejectBookingRequest,
  getDriverTrips,
  getDriverTripById,
  startDriverTrip,
  completeDriverTrip,
  updateDriverLocation,
  updateAvailability,
  getDriverVehicles,
  createDriverVehicle,
  updateDriverVehicle,
  deleteDriverVehicle,
  getDriverEarnings,
} from '../controllers/driverController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { requireRole } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate);
router.use(requireRole(['DRIVER', 'ADMIN']));

router.get('/dashboard', getDriverDashboard);
router.get('/requests', getDriverRequests);
router.post('/bookings/:id/accept', acceptBookingRequest);
router.post('/bookings/:id/reject', rejectBookingRequest);
router.get('/trips', getDriverTrips);
router.get('/trips/:id', getDriverTripById);
router.post('/trips/:id/start', startDriverTrip);
router.post('/trips/:id/complete', completeDriverTrip);
router.put('/location', updateDriverLocation);
router.put('/availability', updateAvailability);
router.get('/earnings', getDriverEarnings);

// Vehicle management
router.get('/vehicles', getDriverVehicles);
router.post('/vehicles', createDriverVehicle);
router.put('/vehicles/:id', updateDriverVehicle);
router.delete('/vehicles/:id', deleteDriverVehicle);

export default router;
