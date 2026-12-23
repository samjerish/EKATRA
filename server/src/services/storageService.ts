import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { env } from '../config/env.js';

interface UploadResult {
  storageKey: string;
  driver: 'local' | 's3';
}

interface SignedAccessResult {
  url: string;
  expiresInSeconds: number;
  driver: 'local' | 's3';
}

const MIME_TO_EXT: Record<string, string> = {
  'application/pdf': '.pdf',
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'application/msword': '.doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
  'application/vnd.ms-excel': '.xls',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': '.xlsx',
  'text/plain': '.txt',
  'text/csv': '.csv',
};

let s3ClientInstance: S3Client | null = null;

function getS3Client(): S3Client {
  if (!s3ClientInstance) {
    s3ClientInstance = new S3Client({
      region: env.s3Region,
      endpoint: env.s3Endpoint,
      credentials:
        env.s3AccessKeyId && env.s3SecretAccessKey
          ? {
              accessKeyId: env.s3AccessKeyId,
              secretAccessKey: env.s3SecretAccessKey,
            }
          : undefined,
    });
  }
  return s3ClientInstance;
}

function resolveSafeLocalPath(storageKey: string): string {
  const resolved = path.resolve(env.privateStorageDir, storageKey);
  if (!resolved.startsWith(env.privateStorageDir + path.sep)) {
    throw new Error('Invalid storage key path traversal attempt');
  }
  return resolved;
}

const CATEGORY_FOLDER_MAP: Record<string, string> = {
  'identity documents': 'identity',
  'educational documents': 'education',
  'financial documents': 'financial',
  'government certificates': 'certificates',
  'employment documents': 'employment',
  'personal records': 'personal',
  'other documents': 'other',
};

function toStorageCategoryFolder(category?: string): string {
  if (!category) return 'other';
  const normalized = category.trim().toLowerCase();
  if (CATEGORY_FOLDER_MAP[normalized]) return CATEGORY_FOLDER_MAP[normalized];
  const slug = normalized.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  return slug || 'other';
}

export async function storePrivateFile(params: {
  userId: string;
  buffer: Buffer;
  mimeType: string;
  category?: string;
  area?: 'my-drive' | 'profile';
}): Promise<UploadResult> {
  const ext = MIME_TO_EXT[params.mimeType] || '.bin';
  const safeUserDir = params.userId.replace(/[^a-fA-F0-9]/g, '');
  const subPath =
    params.area === 'profile'
      ? 'profile'
      : `my-drive/${toStorageCategoryFolder(params.category)}`;
  const storageKey = `users/${safeUserDir}/${subPath}/${uuidv4()}${ext}`;

  if (env.storageDriver === 's3' && env.s3Bucket) {
    const client = getS3Client();
    await client.send(
      new PutObjectCommand({
        Bucket: env.s3Bucket,
        Key: storageKey,
        Body: params.buffer,
        ContentType: params.mimeType,
        ServerSideEncryption: 'AES256',
      }),
    );
    return { storageKey, driver: 's3' };
  }

  // Local private storage (outside public web root, never exposed statically)
  const targetPath = resolveSafeLocalPath(storageKey);
  await fs.mkdir(path.dirname(targetPath), { recursive: true });
  await fs.writeFile(targetPath, params.buffer, { mode: 0o600 });
  return { storageKey, driver: 'local' };
}

export async function deletePrivateFile(storageKey: string): Promise<void> {
  if (env.storageDriver === 's3' && env.s3Bucket) {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: env.s3Bucket,
        Key: storageKey,
      }),
    );
    return;
  }

  try {
    const targetPath = resolveSafeLocalPath(storageKey);
    await fs.unlink(targetPath);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException).code;
    if (code !== 'ENOENT') throw err;
  }
}

export async function readPrivateFile(storageKey: string): Promise<Buffer> {
  if (env.storageDriver === 's3' && env.s3Bucket) {
    const client = getS3Client();
    const res = await client.send(
      new GetObjectCommand({
        Bucket: env.s3Bucket,
        Key: storageKey,
      }),
    );
    if (!res.Body) {
      throw new Error('Empty S3 object body');
    }
    const bytes = await res.Body.transformToByteArray();
    return Buffer.from(bytes);
  }
  const targetPath = resolveSafeLocalPath(storageKey);
  return fs.readFile(targetPath);
}

/**
 * Generates an HMAC-SHA256 short-lived signed download token for local private storage,
 * or an AWS S3 pre-signed URL when STORAGE_DRIVER=s3.
 */
export async function createSignedDownloadAccess(params: {
  documentRecordId: string;
  userId: string;
  storageKey: string;
  originalFilename: string;
  disposition?: 'inline' | 'attachment';
}): Promise<SignedAccessResult> {
  const expiresInSeconds = env.s3SignedUrlExpiresSeconds;

  if (env.storageDriver === 's3' && env.s3Bucket) {
    const client = getS3Client();
    const command = new GetObjectCommand({
      Bucket: env.s3Bucket,
      Key: params.storageKey,
      ResponseContentDisposition: `${params.disposition || 'attachment'}; filename="${params.originalFilename.replace(/[^a-zA-Z0-9._-]/g, '_')}"`,
    });
    const url = await getSignedUrl(client, command, { expiresIn: expiresInSeconds });
    return { url, expiresInSeconds, driver: 's3' };
  }

  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  const disposition = params.disposition || 'attachment';
  const payload = `${params.documentRecordId}:${params.userId}:${exp}:${disposition}`;
  const signature = crypto
    .createHmac('sha256', env.storageSigningSecret)
    .update(payload)
    .digest('hex');

  const query = new URLSearchParams({
    exp: String(exp),
    sig: signature,
    disp: disposition,
  });

  return {
    url: `/api/vault/${params.documentRecordId}/stream?${query.toString()}`,
    expiresInSeconds,
    driver: 'local',
  };
}

export function verifySignedLocalToken(params: {
  documentRecordId: string;
  userId: string;
  exp: string;
  sig: string;
  disposition: string;
}): boolean {
  const expNum = Number(params.exp);
  if (!Number.isFinite(expNum) || expNum < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const payload = `${params.documentRecordId}:${params.userId}:${expNum}:${params.disposition}`;
  const expected = crypto
    .createHmac('sha256', env.storageSigningSecret)
    .update(payload)
    .digest('hex');

  const a = Buffer.from(params.sig, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}
