import { Router } from 'express';
import {
  getCustomers,
  getCustomerById,
  toggleCustomerStatus,
} from '../controllers/customerController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.patch('/:id/status', toggleCustomerStatus);

export default router;
