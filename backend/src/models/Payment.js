import mongoose from 'mongoose';

export const PAYMENT_STATUSES = ['Pending', 'Successful', 'Failed', 'Refunded'];

const paymentSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Booking',
      required: true,
    },
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    paymentMethod: {
      type: String,
      enum: ['RAZORPAY', 'DEV_SIMULATOR'],
      required: true,
    },
    providerOrderId: {
      type: String,
      default: '',
    },
    transactionReference: {
      type: String,
      unique: true,
      sparse: true,
    },
    status: {
      type: String,
      enum: PAYMENT_STATUSES,
      default: 'Pending',
    },
    isSimulated: {
      type: Boolean,
      default: false,
    },
    paidAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

paymentSchema.index({ booking: 1, status: 1 });
paymentSchema.index({ customer: 1 });

export const Payment = mongoose.model('Payment', paymentSchema);
