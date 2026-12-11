import { User } from '../models/User.js';
import { Booking } from '../models/Booking.js';
import { Shipment } from '../models/Shipment.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getCustomers = asyncHandler(async (req, res) => {
  const { search = '', status = '', page = 1, limit = 15 } = req.query;
  const query = { role: 'CUSTOMER' };

  if (status) query.status = status;
  if (search) {
    query.$or = [
      { fullName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { companyName: { $regex: search, $options: 'i' } },
      { phone: { $regex: search, $options: 'i' } },
    ];
  }

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 15));
  const skip = (pageNum - 1) * limitNum;

  const [customers, total] = await Promise.all([
    User.find(query).sort('-createdAt').skip(skip).limit(limitNum),
    User.countDocuments(query),
  ]);

  sendResponse(res, 200, 'Customers fetched successfully', customers, {
    total,
    page: pageNum,
    limit: limitNum,
    totalPages: Math.ceil(total / limitNum) || 1,
  });
});

export const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await User.findOne({ _id: req.params.id, role: 'CUSTOMER' });
  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  const [bookings, shipments] = await Promise.all([
    Booking.find({ customer: customer._id })
      .populate('container', 'containerNumber containerType containerSize')
      .sort('-createdAt')
      .limit(20),
    Shipment.find({ customer: customer._id })
      .populate('container', 'containerNumber')
      .sort('-createdAt')
      .limit(20),
  ]);

  sendResponse(res, 200, 'Customer details fetched successfully', {
    customer,
    bookings,
    shipments,
  });
});

export const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['Active', 'Inactive'].includes(status)) {
    throw new ApiError(400, 'Status must be Active or Inactive.');
  }

  const customer = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'CUSTOMER' },
    { status },
    { new: true }
  );

  if (!customer) {
    throw new ApiError(404, 'Customer not found.');
  }

  sendResponse(res, 200, `Customer account ${status.toLowerCase()}`, customer);
});
