import { Booking } from '../models/Booking.js';
import { Container } from '../models/Container.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateCode } from '../utils/idGenerator.js';
import { createNotification, notifyAdmins } from '../services/notificationService.js';

function calculateEstimatedPrice(baseRatePerDay, pickupDate, expectedDeliveryDate, goodsWeight) {
  const msPerDay = 1000 * 60 * 60 * 24;
  const days = Math.max(1, Math.ceil((new Date(expectedDeliveryDate) - new Date(pickupDate)) / msPerDay));
  const weightSurcharge = Math.round(goodsWeight * 0.15);
  return Math.round(days * (baseRatePerDay || 150) + weightSurcharge);
}

export const createBooking = asyncHandler(async (req, res) => {
  const {
    containerId,
    pickupLocation,
    destination,
    pickupDate,
    expectedDeliveryDate,
    goodsDescription,
    goodsWeight,
    additionalInstructions,
  } = req.body;

  // Atomic check-and-reserve to prevent race conditions
  const container = await Container.findOneAndUpdate(
    { _id: containerId, status: 'Available' },
    { status: 'Reserved' },
    { new: true }
  );

  if (!container) {
    throw new ApiError(400, 'Selected container is not available for booking.');
  }

  const estimatedPrice = calculateEstimatedPrice(
    container.baseRatePerDay,
    pickupDate,
    expectedDeliveryDate,
    goodsWeight
  );

  const booking = await Booking.create({
    bookingId: generateCode('BK'),
    customer: req.user._id,
    container: container._id,
    containerSize: container.containerSize,
    pickupLocation,
    destination,
    pickupDate,
    expectedDeliveryDate,
    goodsDescription,
    goodsWeight,
    additionalInstructions,
    estimatedPrice,
    status: 'Pending',
  });

  await createNotification({
    recipientId: req.user._id,
    type: 'BOOKING_CREATED',
    title: 'Booking Request Submitted',
    message: `Your booking ${booking.bookingId} for container ${container.containerNumber} is pending admin review.`,
    relatedId: booking._id.toString(),
  });

  await notifyAdmins({
    type: 'BOOKING_CREATED',
    title: 'New Booking Request',
    message: `${req.user.fullName} requested container ${container.containerNumber} (${booking.bookingId}).`,
    relatedId: booking._id.toString(),
  });

  const populated = await booking.populate([
    { path: 'container', select: 'containerNumber containerType containerSize currentLocation' },
    { path: 'customer', select: 'fullName email phone companyName' },
  ]);

  sendResponse(res, 201, 'Booking created successfully', populated);
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const { search = '', status = '', page = 1, limit = 15 } = req.query;
  const query = {};
  if (status) query.status = status;
  if (search) {
    query.$or = [
      { bookingId: { $regex: search, $options: 'i' } },
      { pickupLocation: { $regex: search, $options: 'i' } },
      { destination: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('customer', 'fullName email phone companyName')
      .populate('container', 'containerNumber containerType containerSize status')
      .sort('-createdAt')
      .skip(skip)
      .limit(limitNum),
    Booking.countDocuments(query),
  ]);

  sendResponse(res, 200, 'Bookings fetched successfully', bookings, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const { status = '', page = 1, limit = 15 } = req.query;
  const query = { customer: req.user._id };
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [bookings, total] = await Promise.all([
    Booking.find(query)
      .populate('container', 'containerNumber containerType containerSize currentLocation status')
      .sort('-createdAt')
      .skip(skip)
      .limit(limitNum),
    Booking.countDocuments(query),
  ]);

  sendResponse(res, 200, 'Your bookings fetched successfully', bookings, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id)
    .populate('customer', 'fullName email phone companyName address')
    .populate('container');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (req.user.role !== 'ADMIN' && booking.customer._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to view this booking.');
  }

  sendResponse(res, 200, 'Booking fetched successfully', booking);
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const { status, rejectionReason } = req.body;
  const booking = await Booking.findById(req.params.id).populate('container');

  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.status !== 'Pending') {
    throw new ApiError(400, `Cannot ${status.toLowerCase()} a booking that is already ${booking.status}.`);
  }

  if (status === 'Approved') {
    booking.status = 'Awaiting Payment';
    await booking.save();

    await createNotification({
      recipientId: booking.customer,
      type: 'BOOKING_APPROVED',
      title: 'Booking Approved - Payment Required',
      message: `Your booking ${booking.bookingId} has been approved. Please complete payment of $${booking.estimatedPrice} to confirm.`,
      relatedId: booking._id.toString(),
      sendEmail: true,
    });
  } else if (status === 'Rejected') {
    booking.status = 'Rejected';
    booking.rejectionReason = rejectionReason || 'Rejected by administrator';
    await booking.save();

    await Container.findByIdAndUpdate(booking.container._id, { status: 'Available' });

    await createNotification({
      recipientId: booking.customer,
      type: 'BOOKING_REJECTED',
      title: 'Booking Rejected',
      message: `Your booking ${booking.bookingId} was rejected. Reason: ${booking.rejectionReason}`,
      relatedId: booking._id.toString(),
      sendEmail: true,
    });
  }

  sendResponse(res, 200, `Booking ${status.toLowerCase()} successfully`, booking);
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (req.user.role !== 'ADMIN' && booking.customer.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to cancel this booking.');
  }

  if (!['Pending', 'Approved', 'Awaiting Payment'].includes(booking.status)) {
    throw new ApiError(400, `Cannot cancel booking with status ${booking.status}.`);
  }

  booking.status = 'Cancelled';
  await booking.save();

  await Container.findByIdAndUpdate(booking.container, { status: 'Available' });

  sendResponse(res, 200, 'Booking cancelled successfully', booking);
});
