import { Router } from 'express';
import {
  getContainers,
  getContainerById,
  createContainer,
  updateContainer,
  deleteContainer,
} from '../controllers/containerController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validateMiddleware.js';
import { createContainerSchema, updateContainerSchema } from '../validations/containerValidation.js';

const router = Router();

router.get('/', getContainers);
router.get('/:id', getContainerById);
router.post('/', authenticate, authorize('ADMIN'), validate(createContainerSchema), createContainer);
router.put('/:id', authenticate, authorize('ADMIN'), validate(updateContainerSchema), updateContainer);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteContainer);

export default router;
