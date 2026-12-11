import { Router } from 'express';
import {
  getInvoices,
  getInvoiceById,
  downloadInvoicePdf,
} from '../controllers/invoiceController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/', getInvoices);
router.get('/:id', getInvoiceById);
router.get('/:id/download', downloadInvoicePdf);

export default router;
