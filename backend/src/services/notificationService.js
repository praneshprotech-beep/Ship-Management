import nodemailer from 'nodemailer';
import { Notification } from '../models/Notification.js';
import { User } from '../models/User.js';
import { env } from '../config/env.js';
import { getIO } from '../sockets/socketManager.js';

let mailTransporter = null;

function getTransporter() {
  if (mailTransporter) return mailTransporter;
  if (env.smtpHost && env.smtpUser && env.smtpPass) {
    mailTransporter = nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpPort === 465,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }
  return mailTransporter;
}

export async function createNotification({ recipientId, type, title, message, relatedId = '', sendEmail = false }) {
  const notification = await Notification.create({
    recipient: recipientId,
    type,
    title,
    message,
    relatedId,
  });

  const io = getIO();
  if (io) {
    io.to(`user:${recipientId}`).emit('notification:new', notification);
  }

  if (sendEmail) {
    const transporter = getTransporter();
    if (transporter) {
      try {
        const user = await User.findById(recipientId).select('email fullName');
        if (user?.email) {
          await transporter.sendMail({
            from: env.smtpFrom,
            to: user.email,
            subject: `[CargoFlow] ${title}`,
            text: `Hello ${user.fullName},\n\n${message}\n\nRegards,\nCargoFlow Shipping`,
          });
        }
      } catch (err) {
        console.error('[Email] Failed to send notification email:', err.message);
      }
    }
  }

  return notification;
}

export async function notifyAdmins({ type, title, message, relatedId = '' }) {
  const admins = await User.find({ role: 'ADMIN', status: 'Active' }).select('_id');
  const notifications = await Promise.all(
    admins.map((admin) =>
      createNotification({
        recipientId: admin._id,
        type,
        title,
        message,
        relatedId,
      })
    )
  );
  return notifications;
}
