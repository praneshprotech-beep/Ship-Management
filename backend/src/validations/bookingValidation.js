import { z } from 'zod';

export const createBookingSchema = z
  .object({
    containerId: z.string().min(1, 'Container selection is required'),
    pickupLocation: z.string().trim().min(2, 'Pickup location is required'),
    destination: z.string().trim().min(2, 'Destination is required'),
    pickupDate: z.coerce.date(),
    expectedDeliveryDate: z.coerce.date(),
    goodsDescription: z.string().trim().min(3, 'Goods description is required').max(500),
    goodsWeight: z.coerce.number().positive('Goods weight must be a positive number'),
    additionalInstructions: z.string().trim().max(500).optional().default(''),
  })
  .refine((data) => data.expectedDeliveryDate > data.pickupDate, {
    message: 'Expected delivery date must be after pickup date',
    path: ['expectedDeliveryDate'],
  });

export const updateBookingStatusSchema = z.object({
  status: z.enum(['Approved', 'Rejected']),
  rejectionReason: z.string().trim().max(500).optional().default(''),
});
