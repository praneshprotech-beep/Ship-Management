import { Router } from 'express';
import {
  createBooking,
  getAllBookings,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
  cancelBooking,
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createBookingSchema, updateBookingStatusSchema } from '../validations/bookingValidation.js';

const router = Router();

router.use(authenticate);

router.post('/', validate(createBookingSchema), createBooking);
router.get('/', authorize('ADMIN'), getAllBookings);
router.get('/my-bookings', getMyBookings);
router.get('/:id', getBookingById);
router.patch('/:id/status', authorize('ADMIN'), validate(updateBookingStatusSchema), updateBookingStatus);
router.patch('/:id/cancel', cancelBooking);

export default router;
