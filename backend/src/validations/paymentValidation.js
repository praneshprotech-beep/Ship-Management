import { z } from 'zod';

export const createOrderSchema = z.object({
  bookingId: z.string().min(1, 'Booking ID is required'),
});

export const verifyPaymentSchema = z.object({
  paymentId: z.string().min(1, 'Payment ID is required'),
  razorpayOrderId: z.string().optional(),
  razorpayPaymentId: z.string().optional(),
  razorpaySignature: z.string().optional(),
  simulateSuccess: z.boolean().optional(),
});
