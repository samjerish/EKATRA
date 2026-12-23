import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const toBool = (value: string | undefined, fallback: boolean): boolean => {
  if (value === undefined || value === '') return fallback;
  return value.toLowerCase() === 'true' || value === '1';
};

export const env = {
  port: Number(process.env.PORT) || 5001,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProd: process.env.NODE_ENV === 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  mongodbUri: process.env.MONGODB_URI || '',
  useMemoryDbFallback: toBool(process.env.USE_MEMORY_DB_FALLBACK, true),
  jwtAccessSecret:
    process.env.JWT_ACCESS_SECRET || 'ekatra-dev-access-secret-min-32-chars-local-only',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET || 'ekatra-dev-refresh-secret-min-32-chars-local-only',
  jwtAccessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  jwtRefreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  storageDriver: (process.env.STORAGE_DRIVER === 's3' ? 's3' : 'local') as 'local' | 's3',
  storageSigningSecret:
    process.env.STORAGE_SIGNING_SECRET || 'ekatra-dev-storage-signing-secret-local-only',
  internalServiceSecret:
    process.env.INTERNAL_SERVICE_SECRET || 'ekatra-dev-internal-service-secret-local-only',
  privateStorageDir: path.resolve(
    process.cwd(),
    process.env.PRIVATE_STORAGE_DIR || './private-storage',
  ),
  maxUploadSizeBytes: (Number(process.env.MAX_UPLOAD_SIZE_MB) || 10) * 1024 * 1024,
  s3Bucket: process.env.S3_BUCKET || '',
  s3Region: process.env.S3_REGION || 'ap-south-1',
  s3Endpoint: process.env.S3_ENDPOINT || undefined,
  s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || '',
  s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
  s3SignedUrlExpiresSeconds: Number(process.env.S3_SIGNED_URL_EXPIRES_SECONDS) || 180,
  cookieSecure: toBool(process.env.COOKIE_SECURE, process.env.NODE_ENV === 'production'),
  cookieSameSite: (process.env.COOKIE_SAME_SITE || 'lax') as 'lax' | 'strict' | 'none',
  seedAdminEmail: process.env.SEED_ADMIN_EMAIL || 'admin@ekatra.com',
  seedAdminPassword: process.env.SEED_ADMIN_PASSWORD || 'ChangeMe@Admin123',
  seedDemoEmail: process.env.SEED_DEMO_EMAIL || 'arjun@ekatra.com',
  seedDemoPassword: process.env.SEED_DEMO_PASSWORD || 'ChangeMe@Demo123',
};

if (env.isProd) {
  const weakSecrets = [
    env.jwtAccessSecret.includes('dev-'),
    env.jwtRefreshSecret.includes('dev-'),
    env.storageSigningSecret.includes('dev-'),
  ];
  if (weakSecrets.some(Boolean)) {
    throw new Error(
      'Production environment requires explicit JWT_ACCESS_SECRET, JWT_REFRESH_SECRET, and STORAGE_SIGNING_SECRET.',
    );
  }
}
