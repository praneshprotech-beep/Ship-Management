import crypto from 'crypto';
import Razorpay from 'razorpay';
import { Payment } from '../models/Payment.js';
import { Booking } from '../models/Booking.js';
import { Invoice } from '../models/Invoice.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateCode } from '../utils/idGenerator.js';
import { createNotification, notifyAdmins } from '../services/notificationService.js';

const hasRazorpay = Boolean(env.razorpayKeyId && env.razorpayKeySecret);

function getRazorpayClient() {
  if (!hasRazorpay) return null;
  return new Razorpay({
    key_id: env.razorpayKeyId,
    key_secret: env.razorpayKeySecret,
  });
}

export const createPaymentOrder = asyncHandler(async (req, res) => {
  const { bookingId } = req.body;
  const booking = await Booking.findById(bookingId).populate('container');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.customer.toString() !== req.user._id.toString() && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'You do not have permission to pay for this booking.');
  }

  if (!['Approved', 'Awaiting Payment'].includes(booking.status)) {
    throw new ApiError(400, `Booking is not eligible for payment (status: ${booking.status}).`);
  }

  const existingSuccess = await Payment.findOne({ booking: booking._id, status: 'Successful' });
  if (existingSuccess) {
    throw new ApiError(409, 'Payment has already been completed for this booking.');
  }

  if (hasRazorpay) {
    const razorpay = getRazorpayClient();
    const order = await razorpay.orders.create({
      amount: Math.round(booking.estimatedPrice * 100),
      currency: 'USD',
      receipt: booking.bookingId,
    });

    const payment = await Payment.create({
      booking: booking._id,
      customer: booking.customer,
      amount: booking.estimatedPrice,
      currency: 'USD',
      paymentMethod: 'RAZORPAY',
      providerOrderId: order.id,
      status: 'Pending',
      isSimulated: false,
    });

    return sendResponse(res, 201, 'Razorpay payment order created', {
      payment,
      mode: 'RAZORPAY',
      keyId: env.razorpayKeyId,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    });
  }

  // Development Payment Simulator (when Razorpay credentials are not configured)
  const simOrderId = generateCode('SIM-ORD');
  const payment = await Payment.create({
    booking: booking._id,
    customer: booking.customer,
    amount: booking.estimatedPrice,
    currency: 'USD',
    paymentMethod: 'DEV_SIMULATOR',
    providerOrderId: simOrderId,
    status: 'Pending',
    isSimulated: true,
  });

  sendResponse(res, 201, 'Development simulator payment order created', {
    payment,
    mode: 'DEV_SIMULATOR',
    orderId: simOrderId,
    amount: booking.estimatedPrice,
    currency: 'USD',
  });
});

export const verifyPayment = asyncHandler(async (req, res) => {
  const { paymentId, razorpayOrderId, razorpayPaymentId, razorpaySignature, simulateSuccess } = req.body;

  const payment = await Payment.findById(paymentId);
  if (!payment) {
    throw new ApiError(404, 'Payment record not found.');
  }

  if (payment.status === 'Successful') {
    throw new ApiError(409, 'This payment has already been verified.');
  }

  const existingSuccess = await Payment.findOne({ booking: payment.booking, status: 'Successful' });
  if (existingSuccess) {
    throw new ApiError(409, 'Duplicate payment: booking is already paid.');
  }

  if (payment.paymentMethod === 'RAZORPAY') {
    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
      throw new ApiError(400, 'Missing Razorpay verification parameters.');
    }
    const expectedSignature = crypto
      .createHmac('sha256', env.razorpayKeySecret)
      .update(`${razorpayOrderId}|${razorpayPaymentId}`)
      .digest('hex');

    if (expectedSignature !== razorpaySignature) {
      payment.status = 'Failed';
      await payment.save();
      throw new ApiError(400, 'Invalid payment signature. Verification failed.');
    }

    payment.transactionReference = razorpayPaymentId;
  } else {
    // DEV_SIMULATOR
    if (simulateSuccess === false) {
      payment.status = 'Failed';
      await payment.save();
      throw new ApiError(400, 'Simulated payment was declined.');
    }
    payment.transactionReference = generateCode('SIM-TXN');
  }

  payment.status = 'Successful';
  payment.paidAt = new Date();
  await payment.save();

  const booking = await Booking.findByIdAndUpdate(
    payment.booking,
    { status: 'Confirmed' },
    { new: true }
  );

  // Generate Invoice
  const baseFreight = Math.round(booking.estimatedPrice * 0.85);
  const handlingFee = Math.round(booking.estimatedPrice * 0.05);
  const tax = booking.estimatedPrice - baseFreight - handlingFee;

  const invoice = await Invoice.create({
    invoiceNumber: generateCode('INV'),
    booking: booking._id,
    payment: payment._id,
    customer: booking.customer,
    container: booking.container,
    origin: booking.pickupLocation,
    destination: booking.destination,
    priceBreakdown: { baseFreight, handlingFee, tax },
    totalAmount: booking.estimatedPrice,
    paymentStatus: 'Paid',
  });

  await createNotification({
    recipientId: booking.customer,
    type: 'PAYMENT_CONFIRMED',
    title: 'Payment Confirmed & Invoice Issued',
    message: `Payment of $${payment.amount} for booking ${booking.bookingId} is confirmed. Invoice ${invoice.invoiceNumber} is ready.`,
    relatedId: invoice._id.toString(),
    sendEmail: true,
  });

  await notifyAdmins({
    type: 'PAYMENT_CONFIRMED',
    title: 'Booking Payment Received',
    message: `Booking ${booking.bookingId} has been paid ($${payment.amount}) and is ready for shipment creation.`,
    relatedId: booking._id.toString(),
  });

  sendResponse(res, 200, 'Payment verified successfully', { payment, booking, invoice });
});

export const getAllPayments = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 15 } = req.query;
  const query = {};
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [payments, total] = await Promise.all([
    Payment.find(query)
      .populate('customer', 'fullName email companyName')
      .populate('booking', 'bookingId pickupLocation destination')
      .sort('-createdAt')
      .skip(skip)
      .limit(limitNum),
    Payment.countDocuments(query),
  ]);

  sendResponse(res, 200, 'Payments fetched successfully', payments, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

export const getMyPayments = asyncHandler(async (req, res) => {
  const payments = await Payment.find({ customer: req.user._id })
    .populate('booking', 'bookingId pickupLocation destination')
    .sort('-createdAt');

  sendResponse(res, 200, 'Your payments fetched successfully', payments);
});
