import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { env } from './env.js';

let memoryServer: MongoMemoryServer | null = null;

export async function connectAdminDatabase(): Promise<'mongodb' | 'memory'> {
  if (env.adminMongodbUri) {
    try {
      await mongoose.connect(env.adminMongodbUri, { serverSelectionTimeoutMS: 4000 });
      console.log('[ADMIN-DB] Connected to isolated Admin MongoDB');
      return 'mongodb';
    } catch (err) {
      if (!env.useMemoryDbFallback || env.isProd) {
        throw err;
      }
      console.warn('[ADMIN-DB] MongoDB unreachable, falling back to local Memory Server.');
    }
  }

  if (!env.useMemoryDbFallback && env.isProd) {
    throw new Error('ADMIN_MONGODB_URI is required in production.');
  }

  memoryServer = await MongoMemoryServer.create({
    instance: { dbName: 'ekatra_admin' },
  });
  await mongoose.connect(memoryServer.getUri());
  console.log('[ADMIN-DB] Connected to isolated Admin Memory Server.');
  return 'memory';
}

export async function disconnectAdminDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
