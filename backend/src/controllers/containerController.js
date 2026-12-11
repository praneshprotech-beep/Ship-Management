import { Container } from '../models/Container.js';
import { Shipment } from '../models/Shipment.js';
import { Booking } from '../models/Booking.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getContainers = asyncHandler(async (req, res) => {
  const {
    search = '',
    type = '',
    size = '',
    location = '',
    status = '',
    page = 1,
    limit = 12,
    sort = '-createdAt',
  } = req.query;

  const query = {};
  if (search) {
    query.$or = [
      { containerNumber: { $regex: search, $options: 'i' } },
      { currentLocation: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
    ];
  }
  if (type) query.containerType = type;
  if (size) query.containerSize = size;
  if (location) query.currentLocation = { $regex: location, $options: 'i' };
  if (status) query.status = status;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 12));
  const skip = (pageNum - 1) * limitNum;

  const [containers, total] = await Promise.all([
    Container.find(query).sort(sort).skip(skip).limit(limitNum),
    Container.countDocuments(query),
  ]);

  sendResponse(res, 200, 'Containers fetched successfully', containers, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

export const getContainerById = asyncHandler(async (req, res) => {
  const container = await Container.findById(req.params.id);
  if (!container) {
    throw new ApiError(404, 'Container not found.');
  }
  sendResponse(res, 200, 'Container fetched successfully', container);
});

export const createContainer = asyncHandler(async (req, res) => {
  const existing = await Container.findOne({ containerNumber: req.body.containerNumber });
  if (existing) {
    throw new ApiError(409, 'A container with this container number already exists.');
  }
  const container = await Container.create(req.body);
  sendResponse(res, 201, 'Container created successfully', container);
});

export const updateContainer = asyncHandler(async (req, res) => {
  const container = await Container.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!container) {
    throw new ApiError(404, 'Container not found.');
  }
  sendResponse(res, 200, 'Container updated successfully', container);
});

export const deleteContainer = asyncHandler(async (req, res) => {
  const container = await Container.findById(req.params.id);
  if (!container) {
    throw new ApiError(404, 'Container not found.');
  }

  const activeShipment = await Shipment.findOne({
    container: container._id,
    currentStatus: { $ne: 'Delivered' },
  });
  if (activeShipment) {
    throw new ApiError(400, 'Cannot delete container associated with an active shipment.');
  }

  const activeBooking = await Booking.findOne({
    container: container._id,
    status: { $in: ['Pending', 'Approved', 'Awaiting Payment', 'Confirmed'] },
  });
  if (activeBooking) {
    throw new ApiError(400, 'Cannot delete container with active bookings.');
  }

  await container.deleteOne();
  sendResponse(res, 200, 'Container deleted successfully');
});
