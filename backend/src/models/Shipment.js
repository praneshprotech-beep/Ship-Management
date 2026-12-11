import mongoose from 'mongoose';

export const SHIPMENT_STATUSES = [
  'Created',
  'Container Assigned',
  'Picked Up',
  'At Origin Port',
  'Departed',
  'In Transit',
  'Arrived at Destination Port',
  'Customs Clearance',
  'Out for Delivery',
  'Delivered',
];

const shipmentSchema = new mongoose.Schema(
  {
    shipmentId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    trackingNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
      unique: true,
    },
    container: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Container',
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    origin: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    departureDate: {
      type: Date,
      required: true,
    },
    estimatedArrivalDate: {
      type: Date,
      required: true,
    },
    actualArrivalDate: {
      type: Date,
      default: null,
    },
    currentStatus: {
      type: String,
      enum: SHIPMENT_STATUSES,
      default: 'Created',
    },
    assignedVessel: {
      type: String,
      trim: true,
      default: '',
    },
    trackingSource: {
      type: String,
      enum: ['ADMIN_REPORTED', 'EXTERNAL_GPS_PROVIDER'],
      default: 'ADMIN_REPORTED',
    },
  },
  { timestamps: true }
);

shipmentSchema.index({ customer: 1, currentStatus: 1 });

export const Shipment = mongoose.model('Shipment', shipmentSchema);
