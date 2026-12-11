import { Shipment, SHIPMENT_STATUSES } from '../models/Shipment.js';
import { TrackingHistory } from '../models/TrackingHistory.js';
import { Booking } from '../models/Booking.js';
import { Container } from '../models/Container.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { generateCode } from '../utils/idGenerator.js';
import { createNotification } from '../services/notificationService.js';
import { getIO } from '../sockets/socketManager.js';

export const createShipment = asyncHandler(async (req, res) => {
  const { bookingId, departureDate, estimatedArrivalDate, assignedVessel } = req.body;

  const booking = await Booking.findById(bookingId).populate('container');
  if (!booking) {
    throw new ApiError(404, 'Booking not found.');
  }

  if (booking.status !== 'Confirmed') {
    throw new ApiError(400, 'Shipment can only be created for a Confirmed (paid) booking.');
  }

  const existing = await Shipment.findOne({ booking: booking._id });
  if (existing) {
    throw new ApiError(409, 'A shipment already exists for this booking.');
  }

  const shipment = await Shipment.create({
    shipmentId: generateCode('SHP'),
    trackingNumber: generateCode('TRK'),
    booking: booking._id,
    container: booking.container._id,
    customer: booking.customer,
    origin: booking.pickupLocation,
    destination: booking.destination,
    departureDate: departureDate || booking.pickupDate,
    estimatedArrivalDate: estimatedArrivalDate || booking.expectedDeliveryDate,
    currentStatus: 'Created',
    assignedVessel: assignedVessel || '',
    trackingSource: 'ADMIN_REPORTED',
  });

  await TrackingHistory.create({
    shipment: shipment._id,
    shipmentId: shipment.shipmentId,
    status: 'Created',
    location: booking.pickupLocation,
    description: 'Shipment created and container assigned.',
    source: 'ADMIN_REPORTED',
    updatedBy: req.user._id,
  });

  await Container.findByIdAndUpdate(booking.container._id, { status: 'Booked' });

  await createNotification({
    recipientId: booking.customer,
    type: 'SHIPMENT_UPDATED',
    title: 'Shipment Created',
    message: `Shipment ${shipment.shipmentId} (Tracking: ${shipment.trackingNumber}) has been created for your booking ${booking.bookingId}.`,
    relatedId: shipment._id.toString(),
    sendEmail: true,
  });

  sendResponse(res, 201, 'Shipment created successfully', shipment);
});

export const getShipments = asyncHandler(async (req, res) => {
  const { search = '', status = '', page = 1, limit = 15 } = req.query;
  const query = {};

  if (req.user.role !== 'ADMIN') {
    query.customer = req.user._id;
  }
  if (status) query.currentStatus = status;
  if (search) {
    query.$or = [
      { shipmentId: { $regex: search, $options: 'i' } },
      { trackingNumber: { $regex: search, $options: 'i' } },
      { origin: { $regex: search, $options: 'i' } },
      { destination: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [shipments, total] = await Promise.all([
    Shipment.find(query)
      .populate('customer', 'fullName email companyName')
      .populate('container', 'containerNumber containerType containerSize')
      .populate('booking', 'bookingId')
      .sort('-createdAt')
      .skip(skip)
      .limit(limitNum),
    Shipment.countDocuments(query),
  ]);

  sendResponse(res, 200, 'Shipments fetched successfully', shipments, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

export const getShipmentById = asyncHandler(async (req, res) => {
  const shipment = await Shipment.findById(req.params.id)
    .populate('customer', 'fullName email phone companyName')
    .populate('container')
    .populate('booking');

  if (!shipment) {
    throw new ApiError(404, 'Shipment not found.');
  }

  if (req.user.role !== 'ADMIN' && shipment.customer._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to view this shipment.');
  }

  const history = await TrackingHistory.find({ shipment: shipment._id })
    .populate('updatedBy', 'fullName role')
    .sort('createdAt');

  sendResponse(res, 200, 'Shipment fetched successfully', { shipment, history });
});

export const trackShipmentPublic = asyncHandler(async (req, res) => {
  const trackingNumber = req.params.trackingNumber.trim().toUpperCase();
  const shipment = await Shipment.findOne({ trackingNumber })
    .populate('container', 'containerNumber containerType containerSize')
    .select('-customer');

  if (!shipment) {
    throw new ApiError(404, `No shipment found with tracking number ${trackingNumber}.`);
  }

  const history = await TrackingHistory.find({ shipment: shipment._id })
    .select('status location description source createdAt')
    .sort('createdAt');

  sendResponse(res, 200, 'Tracking details fetched successfully', { shipment, history });
});

export const updateShipmentStatus = asyncHandler(async (req, res) => {
  const { status, location, description, source } = req.body;
  const shipment = await Shipment.findById(req.params.id);

  if (!shipment) {
    throw new ApiError(404, 'Shipment not found.');
  }

  const currentIdx = SHIPMENT_STATUSES.indexOf(shipment.currentStatus);
  const nextIdx = SHIPMENT_STATUSES.indexOf(status);

  if (nextIdx <= currentIdx) {
    throw new ApiError(
      400,
      `Invalid status transition from "${shipment.currentStatus}" to "${status}".`
    );
  }

  shipment.currentStatus = status;
  shipment.trackingSource = source || 'ADMIN_REPORTED';

  if (status === 'Delivered') {
    shipment.actualArrivalDate = new Date();
    await Container.findByIdAndUpdate(shipment.container, {
      status: 'Available',
      currentLocation: location,
    });
    await Booking.findByIdAndUpdate(shipment.booking, { status: 'Completed' });
  } else if (['Picked Up', 'Departed', 'In Transit', 'Out for Delivery'].includes(status)) {
    await Container.findByIdAndUpdate(shipment.container, {
      status: 'In Transit',
      currentLocation: location,
    });
  }

  await shipment.save();

  const historyEntry = await TrackingHistory.create({
    shipment: shipment._id,
    shipmentId: shipment.shipmentId,
    status,
    location,
    description,
    source: source || 'ADMIN_REPORTED',
    updatedBy: req.user._id,
  });

  const io = getIO();
  if (io) {
    io.to(`track:${shipment.trackingNumber}`).emit('shipment:updated', {
      shipment,
      latestUpdate: historyEntry,
    });
  }

  await createNotification({
    recipientId: shipment.customer,
    type: status === 'Delivered' ? 'SHIPMENT_DELIVERED' : 'SHIPMENT_UPDATED',
    title: status === 'Delivered' ? 'Shipment Delivered' : `Shipment Status: ${status}`,
    message: `Shipment ${shipment.shipmentId} (${shipment.trackingNumber}) is now "${status}" at ${location}.`,
    relatedId: shipment._id.toString(),
    sendEmail: true,
  });

  sendResponse(res, 200, 'Shipment status updated successfully', { shipment, historyEntry });
});
