import { Router } from 'express';
import {
  getDashboardStats,
  getRevenueAnalytics,
  getBookingAnalytics,
  getShipmentAnalytics,
  exportReportCsv,
} from '../controllers/dashboardController.js';
import { authenticate, authorize } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);

router.get('/stats', getDashboardStats);
router.get('/revenue', authorize('ADMIN'), getRevenueAnalytics);
router.get('/bookings', authorize('ADMIN'), getBookingAnalytics);
router.get('/shipments', authorize('ADMIN'), getShipmentAnalytics);
router.get('/export', authorize('ADMIN'), exportReportCsv);

export default router;
