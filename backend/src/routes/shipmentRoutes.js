import { Router } from 'express';
import {
  createShipment,
  getShipments,
  getShipmentById,
  trackShipmentPublic,
  updateShipmentStatus,
} from '../controllers/shipmentController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createShipmentSchema, updateShipmentStatusSchema } from '../validations/shipmentValidation.js';

const router = Router();

// Public tracking route
router.get('/track/:trackingNumber', trackShipmentPublic);

router.use(authenticate);

router.post('/', authorize('ADMIN'), validate(createShipmentSchema), createShipment);
router.get('/', getShipments);
router.get('/:id', getShipmentById);
router.patch('/:id/status', authorize('ADMIN'), validate(updateShipmentStatusSchema), updateShipmentStatus);

export default router;
