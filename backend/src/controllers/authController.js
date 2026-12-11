import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { sendResponse } from '../utils/apiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const adminLoginAttempts = new Map();
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 5 * 60 * 1000;

function signToken(user, rememberMe = true) {
  return jwt.sign({ id: user._id, role: user.role }, env.jwtSecret, {
    expiresIn: rememberMe ? env.jwtExpiresIn : '1d',
  });
}

function setAuthCookie(res, token, rememberMe = true) {
  res.cookie('cargoflow_token', token, {
    httpOnly: true,
    secure: env.nodeEnv === 'production',
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    maxAge: (rememberMe ? 7 : 1) * 24 * 60 * 60 * 1000,
  });
}

async function authenticateUser(email, password) {
  const user = await User.findOne({ email }).select('+passwordHash');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  if (user.status !== 'Active') {
    throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  }
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }
  return user;
}

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, companyName, address, password } = req.body;

  const existing = await User.findOne({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists.');
  }

  const user = await User.create({
    fullName,
    email,
    phone,
    companyName,
    address,
    passwordHash: password,
    role: 'CUSTOMER',
    status: 'Active',
  });

  const token = signToken(user, true);
  setAuthCookie(res, token, true);

  sendResponse(res, 201, 'Registration successful', { user, token });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = true } = req.body;
  const user = await authenticateUser(email, password);
  const token = signToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  sendResponse(res, 200, 'Login successful', { user: user.toJSON(), token });
});

export const customerLogin = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = true } = req.body;
  const user = await authenticateUser(email, password);

  if (user.role !== 'CUSTOMER') {
    throw new ApiError(403, 'Please use the Admin Portal to sign in with an administrator account.');
  }

  const token = signToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  sendResponse(res, 200, 'Customer login successful', { user: user.toJSON(), token });
});

export const adminLogin = asyncHandler(async (req, res) => {
  const { email, password, rememberMe = false } = req.body;

  const attempt = adminLoginAttempts.get(email);
  if (attempt && attempt.lockedUntil && attempt.lockedUntil > Date.now()) {
    const mins = Math.ceil((attempt.lockedUntil - Date.now()) / 60000);
    throw new ApiError(429, `Too many failed admin login attempts. Try again in ${mins} minute(s).`);
  }

  let user;
  try {
    user = await authenticateUser(email, password);
  } catch (err) {
    const current = adminLoginAttempts.get(email) || { count: 0, lockedUntil: null };
    current.count += 1;
    if (current.count >= MAX_ATTEMPTS) {
      current.lockedUntil = Date.now() + LOCK_DURATION_MS;
    }
    adminLoginAttempts.set(email, current);
    throw err;
  }

  if (user.role !== 'ADMIN') {
    throw new ApiError(403, 'Access denied. Administrator privileges are required.');
  }

  adminLoginAttempts.delete(email);
  const token = signToken(user, rememberMe);
  setAuthCookie(res, token, rememberMe);
  sendResponse(res, 200, 'Admin login successful', { user: user.toJSON(), token });
});

export const logout = asyncHandler(async (req, res) => {
  res.clearCookie('cargoflow_token', {
    httpOnly: true,
    sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
    secure: env.nodeEnv === 'production',
  });
  sendResponse(res, 200, 'Logged out successfully');
});

export const getMe = asyncHandler(async (req, res) => {
  sendResponse(res, 200, 'Current user fetched', { user: req.user });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};
  const allowed = ['fullName', 'phone', 'companyName', 'address'];
  for (const field of allowed) {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  sendResponse(res, 200, 'Profile updated successfully', { user });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id).select('+passwordHash');

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.passwordHash = newPassword;
  await user.save();

  sendResponse(res, 200, 'Password changed successfully');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });

  if (user) {
    const rawToken = crypto.randomBytes(24).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');
    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
    await user.save({ validateBeforeSave: false });
  }

  sendResponse(
    res,
    200,
    'If an account with that email exists, password reset instructions have been issued.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token, newPassword } = req.body;
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+passwordHash');

  if (!user) {
    throw new ApiError(400, 'Invalid or expired password reset token.');
  }

  user.passwordHash = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  sendResponse(res, 200, 'Password has been reset successfully. You can now log in.');
});
