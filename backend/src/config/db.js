import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;

async function startInMemory() {
  const { MongoMemoryServer } = await import('mongodb-memory-server');
  memoryServer = await MongoMemoryServer.create();
  const uri = memoryServer.getUri();
  console.log('[DB] Using in-memory MongoDB instance');
  return uri;
}

export async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  let uri = env.mongodbUri;

  if (env.useInMemoryDb && env.nodeEnv !== 'production') {
    uri = await startInMemory();
  }

  try {
    const conn = await mongoose.connect(uri, {
      autoIndex: true,
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[DB] MongoDB connected: ${conn.connection.host}`);
    return conn.connection;
  } catch (err) {
    if (env.nodeEnv !== 'production' && !env.useInMemoryDb) {
      console.warn(`[DB] Could not connect to ${uri} (${err.message}). Falling back to in-memory MongoDB.`);
      const fallbackUri = await startInMemory();
      const conn = await mongoose.connect(fallbackUri, { autoIndex: true });
      console.log(`[DB] MongoDB connected (in-memory fallback): ${conn.connection.host}`);
      return conn.connection;
    }
    throw err;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
