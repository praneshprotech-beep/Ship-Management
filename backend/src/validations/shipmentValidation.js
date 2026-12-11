import { z } from 'zod';
import { SHIPMENT_STATUSES } from '../models/Shipment.js';

export const createShipmentSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
  departureDate: z.coerce.date().optional(),
  estimatedArrivalDate: z.coerce.date().optional(),
  assignedVessel: z.string().trim().max(120).optional().default(''),
});

export const updateShipmentStatusSchema = z.object({
  status: z.enum(SHIPMENT_STATUSES),
  location: z.string().trim().min(2, 'Location is required'),
  description: z.string().trim().min(3, 'Description is required').max(500),
  source: z.enum(['ADMIN_REPORTED', 'EXTERNAL_GPS_PROVIDER']).optional().default('ADMIN_REPORTED'),
});
