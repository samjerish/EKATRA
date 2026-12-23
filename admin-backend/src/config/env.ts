import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const toBool = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
};

export const env = {
  port: Number(process.env.ADMIN_PORT) || 5002,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  adminClientUrl: process.env.ADMIN_CLIENT_URL || 'http://localhost:5175',
  adminMongodbUri: process.env.ADMIN_MONGODB_URI || '',
  useMemoryDbFallback: toBool(process.env.USE_MEMORY_DB_FALLBACK, true),
  adminJwtSecret:
    process.env.ADMIN_JWT_SECRET || 'ekatra-dev-admin-jwt-secret-min-32-chars-isolated',
  adminJwtExpiresIn: process.env.ADMIN_JWT_EXPIRES_IN || '30m',
  memberServiceUrl: process.env.MEMBER_SERVICE_URL || 'http://localhost:5001',
  internalServiceSecret:
    process.env.INTERNAL_SERVICE_SECRET || 'ekatra-dev-internal-service-secret-local-only',
  seedAdminUsername: process.env.SEED_ADMIN_USERNAME || 'ekatra_admin',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@AdminPortal123',
};

if (env.isProd && env.adminJwtSecret.includes('dev-')) {
  throw new Error('Production admin-backend requires an explicit ADMIN_JWT_SECRET.');
}
