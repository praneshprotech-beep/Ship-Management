import mongoose from 'mongoose';

export const BOOKING_STATUSES = [
  'Pending',
  'Approved',
  'Rejected',
  'Awaiting Payment',
  'Confirmed',
  'Cancelled',
  'Completed',
];

const bookingSchema = new mongoose.Schema(
  {
    bookingId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    container: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Container',
      required: true,
    },
    containerSize: {
      type: String,
      required: true,
    },
    pickupLocation: {
      type: String,
      required: true,
      trim: true,
    },
    destination: {
      type: String,
      required: true,
      trim: true,
    },
    pickupDate: {
      type: Date,
      required: true,
    },
    expectedDeliveryDate: {
      type: Date,
      required: true,
    },
    goodsDescription: {
      type: String,
      required: true,
      trim: true,
    },
    goodsWeight: {
      type: Number,
      required: true,
      min: 0.1,
    },
    additionalInstructions: {
      type: String,
      trim: true,
      default: '',
    },
    estimatedPrice: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: BOOKING_STATUSES,
      default: 'Pending',
    },
    rejectionReason: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

bookingSchema.index({ customer: 1, status: 1 });
bookingSchema.index({ container: 1, status: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
