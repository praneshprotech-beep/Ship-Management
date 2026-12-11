import { Router } from 'express';
import {
  createPaymentOrder,
  verifyPayment,
  getAllPayments,
  getMyPayments,
} from '../controllers/paymentController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createOrderSchema, verifyPaymentSchema } from '../validations/paymentValidation.js';

const router = Router();

router.use(authenticate);

router.post('/create-order', validate(createOrderSchema), createPaymentOrder);
router.post('/verify', validate(verifyPaymentSchema), verifyPayment);
router.get('/', authorize('ADMIN'), getAllPayments);
router.get('/my-payments', getMyPayments);

export default router;
