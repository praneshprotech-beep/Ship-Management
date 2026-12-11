import mongoose from 'mongoose';
import { SHIPMENT_STATUSES } from './Shipment.js';

const trackingHistorySchema = new mongoose.Schema(
  {
    shipment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Shipment',
      required: true,
    },
    shipmentId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: SHIPMENT_STATUSES,
      required: true,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    source: {
      type: String,
      enum: ['ADMIN_REPORTED', 'EXTERNAL_GPS_PROVIDER'],
      default: 'ADMIN_REPORTED',
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
  },
  { timestamps: true }
);

trackingHistorySchema.index({ shipment: 1, createdAt: 1 });

export const TrackingHistory = mongoose.model('TrackingHistory', trackingHistorySchema);
