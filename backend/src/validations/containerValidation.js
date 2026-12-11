import { z } from 'zod';
import { CONTAINER_TYPES, CONTAINER_SIZES, CONTAINER_STATUSES } from '../models/Container.js';

export const createContainerSchema = z.object({
  containerNumber: z.string().trim().min(4, 'Container number is required').max(30).toUpperCase(),
  containerType: z.enum(CONTAINER_TYPES),
  containerSize: z.enum(CONTAINER_SIZES),
  capacity: z.string().trim().min(1, 'Capacity is required'),
  currentLocation: z.string().trim().min(2, 'Current location is required'),
  condition: z.enum(['New', 'Good', 'Fair', 'Needs Repair']).optional().default('Good'),
  status: z.enum(CONTAINER_STATUSES).optional().default('Available'),
  baseRatePerDay: z.coerce.number().min(0, 'Rate must be non-negative').optional().default(150),
  description: z.string().trim().max(1000).optional().default(''),
  image: z.string().trim().optional().default(''),
});

export const updateContainerSchema = createContainerSchema.partial();
