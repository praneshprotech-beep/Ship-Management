import mongoose from 'mongoose';

export const CONTAINER_TYPES = [
  'Standard',
  'High Cube',
  'Refrigerated',
  'Open Top',
  'Flat Rack',
  'Tank Container',
];

export const CONTAINER_SIZES = ['20 Feet', '40 Feet', '40 Feet High Cube'];

export const CONTAINER_STATUSES = [
  'Available',
  'Reserved',
  'Booked',
  'In Transit',
  'Under Maintenance',
];

const containerSchema = new mongoose.Schema(
  {
    containerNumber: {
      type: String,
      required: [true, 'Container number is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    containerType: {
      type: String,
      required: true,
      enum: CONTAINER_TYPES,
    },
    containerSize: {
      type: String,
      required: true,
      enum: CONTAINER_SIZES,
    },
    capacity: {
      type: String,
      required: [true, 'Capacity is required'],
      trim: true,
    },
    currentLocation: {
      type: String,
      required: [true, 'Current location is required'],
      trim: true,
    },
    condition: {
      type: String,
      enum: ['New', 'Good', 'Fair', 'Needs Repair'],
      default: 'Good',
    },
    status: {
      type: String,
      enum: CONTAINER_STATUSES,
      default: 'Available',
    },
    baseRatePerDay: {
      type: Number,
      default: 150,
      min: 0,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    image: {
      type: String,
      default: '',
    },
  },
  { timestamps: true }
);

containerSchema.index({ status: 1, containerType: 1, containerSize: 1 });

export const Container = mongoose.model('Container', containerSchema);
