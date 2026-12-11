import PDFDocument from 'pdfkit';
import { Invoice } from '../models/Invoice.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getInvoices = asyncHandler(async (req, res) => {
  const query = req.user.role === 'ADMIN' ? {} : { customer: req.user._id };

  const invoices = await Invoice.find(query)
    .populate('customer', 'fullName email companyName address phone')
    .populate('booking', 'bookingId pickupDate expectedDeliveryDate')
    .populate('container', 'containerNumber containerType containerSize')
    .sort('-createdAt');

  sendResponse(res, 200, 'Invoices fetched successfully', invoices);
});

export const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('customer', 'fullName email companyName address phone')
    .populate('booking', 'bookingId pickupDate expectedDeliveryDate goodsDescription goodsWeight')
    .populate('container', 'containerNumber containerType containerSize')
    .populate('payment', 'transactionReference paymentMethod paidAt isSimulated');

  if (!invoice) {
    throw new ApiError(404, 'Invoice not found.');
  }

  if (req.user.role !== 'ADMIN' && invoice.customer._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to view this invoice.');
  }

  sendResponse(res, 200, 'Invoice fetched successfully', invoice);
});

export const downloadInvoicePdf = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id)
    .populate('customer', 'fullName email companyName address phone')
    .populate('booking', 'bookingId')
    .populate('container', 'containerNumber containerType containerSize');

  if (!invoice) {
    throw new ApiError(404, 'Invoice not found.');
  }

  if (req.user.role !== 'ADMIN' && invoice.customer._id.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to download this invoice.');
  }

  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=${invoice.invoiceNumber}.pdf`);
  doc.pipe(res);

  doc.fontSize(22).fillColor('#0F2942').text('CARGOFLOW SHIPPING', { align: 'left' });
  doc.fontSize(10).fillColor('#555555').text('International Container Logistics & Freight');
  doc.moveDown();

  doc.fontSize(16).fillColor('#0F2942').text(`INVOICE: ${invoice.invoiceNumber}`);
  doc.fontSize(10).fillColor('#333333').text(`Issued Date: ${new Date(invoice.issuedAt).toDateString()}`);
  doc.text(`Payment Status: ${invoice.paymentStatus}`);
  doc.text(`Booking Reference: ${invoice.booking?.bookingId || '-'}`);
  doc.moveDown();

  doc.fontSize(12).fillColor('#0F2942').text('Bill To:');
  doc.fontSize(10).fillColor('#333333').text(invoice.customer?.fullName || '');
  if (invoice.customer?.companyName) doc.text(invoice.customer.companyName);
  doc.text(invoice.customer?.email || '');
  if (invoice.customer?.phone) doc.text(invoice.customer.phone);
  doc.moveDown();

  doc.fontSize(12).fillColor('#0F2942').text('Shipment & Container Details:');
  doc.fontSize(10).fillColor('#333333').text(
    `Container: ${invoice.container?.containerNumber || '-'} (${invoice.container?.containerType || ''} - ${invoice.container?.containerSize || ''})`
  );
  doc.text(`Route: ${invoice.origin} -> ${invoice.destination}`);
  doc.moveDown();

  doc.fontSize(12).fillColor('#0F2942').text('Price Breakdown:');
  doc.fontSize(10).fillColor('#333333').text(`Base Freight: $${invoice.priceBreakdown.baseFreight}`);
  doc.text(`Handling Fee: $${invoice.priceBreakdown.handlingFee}`);
  doc.text(`Tax: $${invoice.priceBreakdown.tax}`);
  doc.moveDown(0.5);
  doc.fontSize(13).fillColor('#0F2942').text(`Total Amount: $${invoice.totalAmount}`);

  doc.end();
});
