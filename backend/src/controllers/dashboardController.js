import { Container } from '../models/Container.js';
import { User } from '../models/User.js';
import { Booking } from '../models/Booking.js';
import { Shipment } from '../models/Shipment.js';
import { Payment } from '../models/Payment.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getDashboardStats = asyncHandler(async (req, res) => {
  if (req.user.role === 'CUSTOMER') {
    const customerId = req.user._id;
    const [totalBookings, activeShipments, completedShipments, pendingPayments, recentBookings, recentShipments] =
      await Promise.all([
        Booking.countDocuments({ customer: customerId }),
        Shipment.countDocuments({ customer: customerId, currentStatus: { $ne: 'Delivered' } }),
        Shipment.countDocuments({ customer: customerId, currentStatus: 'Delivered' }),
        Booking.countDocuments({ customer: customerId, status: { $in: ['Approved', 'Awaiting Payment'] } }),
        Booking.find({ customer: customerId })
          .populate('container', 'containerNumber containerType containerSize')
          .sort('-createdAt')
          .limit(5),
        Shipment.find({ customer: customerId })
          .populate('container', 'containerNumber')
          .sort('-updatedAt')
          .limit(5),
      ]);

    return sendResponse(res, 200, 'Customer dashboard stats fetched', {
      totalBookings,
      activeShipments,
      completedShipments,
      pendingPayments,
      recentBookings,
      recentShipments,
    });
  }

  const [
    totalContainers,
    availableContainers,
    bookedContainers,
    inTransitContainers,
    totalCustomers,
    totalBookings,
    pendingBookings,
    activeShipments,
    completedDeliveries,
    revenueAgg,
    recentBookings,
    recentShipments,
    recentCustomers,
    containerStatusDist,
  ] = await Promise.all([
    Container.countDocuments(),
    Container.countDocuments({ status: 'Available' }),
    Container.countDocuments({ status: { $in: ['Reserved', 'Booked'] } }),
    Container.countDocuments({ status: 'In Transit' }),
    User.countDocuments({ role: 'CUSTOMER' }),
    Booking.countDocuments(),
    Booking.countDocuments({ status: 'Pending' }),
    Shipment.countDocuments({ currentStatus: { $ne: 'Delivered' } }),
    Shipment.countDocuments({ currentStatus: 'Delivered' }),
    Payment.aggregate([
      { $match: { status: 'Successful' } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]),
    Booking.find()
      .populate('customer', 'fullName email')
      .populate('container', 'containerNumber')
      .sort('-createdAt')
      .limit(5),
    Shipment.find()
      .populate('container', 'containerNumber')
      .sort('-updatedAt')
      .limit(5),
    User.find({ role: 'CUSTOMER' }).sort('-createdAt').limit(5),
    Container.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
  ]);

  const totalRevenue = revenueAgg[0]?.total || 0;

  sendResponse(res, 200, 'Admin dashboard stats fetched', {
    totalContainers,
    availableContainers,
    bookedContainers,
    inTransitContainers,
    totalCustomers,
    totalBookings,
    pendingBookings,
    activeShipments,
    completedDeliveries,
    totalRevenue,
    recentBookings,
    recentShipments,
    recentCustomers,
    containerStatusDist: containerStatusDist.map((d) => ({ name: d._id, value: d.count })),
  });
});

export const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const { startDate, endDate } = req.query;
  const match = { status: 'Successful' };
  if (startDate || endDate) {
    match.paidAt = {};
    if (startDate) match.paidAt.$gte = new Date(startDate);
    if (endDate) match.paidAt.$lte = new Date(endDate);
  }

  const monthly = await Payment.aggregate([
    { $match: match },
    {
      $group: {
        _id: {
          year: { $year: { $ifNull: ['$paidAt', '$createdAt'] } },
          month: { $month: { $ifNull: ['$paidAt', '$createdAt'] } },
        },
        revenue: { $sum: '$amount' },
        count: { $sum: 1 },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const formatted = monthly.map((m) => ({
    month: `${monthNames[m._id.month - 1]} ${m._id.year}`,
    revenue: m.revenue,
    transactions: m.count,
  }));

  sendResponse(res, 200, 'Revenue analytics fetched', formatted);
});

export const getBookingAnalytics = asyncHandler(async (req, res) => {
  const byStatus = await Booking.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  sendResponse(
    res,
    200,
    'Booking analytics fetched',
    byStatus.map((b) => ({ status: b._id, count: b.count }))
  );
});

export const getShipmentAnalytics = asyncHandler(async (req, res) => {
  const byStatus = await Shipment.aggregate([
    { $group: { _id: '$currentStatus', count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  sendResponse(
    res,
    200,
    'Shipment analytics fetched',
    byStatus.map((s) => ({ status: s._id, count: s.count }))
  );
});

export const exportReportCsv = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate('customer', 'fullName email')
    .populate('container', 'containerNumber')
    .sort('-createdAt');

  const header = 'Booking ID,Customer,Email,Container,Origin,Destination,Estimated Price,Status,Created At\n';
  const rows = bookings
    .map((b) =>
      [
        b.bookingId,
        `"${b.customer?.fullName || ''}"`,
        b.customer?.email || '',
        b.container?.containerNumber || '',
        `"${b.pickupLocation}"`,
        `"${b.destination}"`,
        b.estimatedPrice,
        b.status,
        b.createdAt.toISOString(),
      ].join(',')
    )
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=cargoflow-report.csv');
  res.status(200).send(header + rows);
});
