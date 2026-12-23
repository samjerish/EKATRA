import fs from 'fs/promises';
import path from 'path';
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
  const isTest = env.nodeEnv === 'test';
  let instanceOpts: { dbName: string; dbPath?: string; storageEngine?: 'wiredTiger' } = {
    dbName: 'ekatra',
  };
  if (!isTest) {
    const dbPath = path.resolve(process.cwd(), '.mongo-data');
    await fs.mkdir(dbPath, { recursive: true });
    instanceOpts = { dbName: 'ekatra', dbPath, storageEngine: 'wiredTiger' };
  }
  const mongod = await MongoMemoryServer.create({
    instance: instanceOpts,
  });
  memoryServerInstance = mongod;
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  usingMemoryDb = true;
  console.log(
    isTest
      ? '[DB] Connected to ephemeral MongoDB Memory Server (test mode).'
      : '[DB] Connected to persistent local MongoDB (.mongo-data).',
  );
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
    memoryServerInstance = null;
  }
}
