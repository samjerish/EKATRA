import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServerInstance: { getUri: () => string; stop: () => Promise<boolean> } | null = null;
let usingMemoryDb = false;

export const isUsingMemoryDb = (): boolean => usingMemoryDb;

export async function connectDatabase(): Promise<void> {
  mongoose.set('strictQuery', true);

  if (env.mongodbUri) {
    try {
      await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 4000 });
      usingMemoryDb = false;
      console.log('[DB] Connected to MongoDB.');
      return;
    } catch (err) {
      if (!env.useMemoryDbFallback || env.isProd) {
        throw err;
      }
      console.warn(
        '[DB] Could not connect to MONGODB_URI; falling back to local MongoDB Memory Server for development.',
      );
    }
  }

  if (!env.useMemoryDbFallback && !env.mongodbUri) {
    throw new Error('MONGODB_URI is required when USE_MEMORY_DB_FALLBACK=false.');
  }

  const { MongoMemoryServer } = await import('mongodb-memory-server');
  const mongod = await MongoMemoryServer.create({
    instance: { dbName: 'ekatra' },
  });
  memoryServerInstance = mongod;
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  usingMemoryDb = true;
  console.log('[DB] Connected to local MongoDB Memory Server (zero-config dev mode).');
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}
