import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

let io = null;

export function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrls,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (token) {
      try {
        const decoded = jwt.verify(token, env.jwtSecret);
        socket.userId = decoded.id;
        socket.userRole = decoded.role;
      } catch {
        // Allow public tracking room subscriptions even without auth
      }
    }
    next();
  });

  io.on('connection', (socket) => {
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
      if (socket.userRole === 'ADMIN') {
        socket.join('admins');
      }
    }

    socket.on('track:subscribe', (trackingNumber) => {
      if (trackingNumber) {
        socket.join(`track:${String(trackingNumber).toUpperCase()}`);
      }
    });

    socket.on('track:unsubscribe', (trackingNumber) => {
      if (trackingNumber) {
        socket.leave(`track:${String(trackingNumber).toUpperCase()}`);
      }
    });
  });

  return io;
}

export function getIO() {
  return io;
}
