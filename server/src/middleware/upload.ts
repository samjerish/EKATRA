import multer from 'multer';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

export const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/png',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
  'text/csv',
]);

export const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: env.maxUploadSizeBytes,
    files: 10,
  },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(
        new AppError(
          'Supported formats: PDF, JPG, JPEG, PNG, DOC, DOCX, XLS, XLSX, TXT, and CSV.',
          400,
          'INVALID_FILE_TYPE',
        ),
      );
      return;
    }
    cb(null, true);
  },
});

export function verifyFileMagicBytes(buffer: Buffer, declaredMime: string): boolean {
  if (buffer.length === 0) return false;

  if (declaredMime === 'application/pdf') {
    return buffer.length >= 5 && buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (declaredMime === 'image/png') {
    if (buffer.length < 8) return false;
    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    return buffer.subarray(0, 8).equals(pngSig);
  }
  if (declaredMime === 'image/jpeg') {
    return buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (
    declaredMime === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
    declaredMime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ) {
    return (
      buffer.length >= 4 &&
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      buffer[2] === 0x03 &&
      buffer[3] === 0x04
    );
  }
  if (declaredMime === 'application/msword' || declaredMime === 'application/vnd.ms-excel') {
    if (buffer.length < 8) return false;
    const ole2 = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
    return buffer.subarray(0, 8).equals(ole2);
  }
  if (declaredMime === 'text/plain' || declaredMime === 'text/csv') {
    const sample = buffer.subarray(0, Math.min(buffer.length, 1024));
    for (let i = 0; i < sample.length; i++) {
      if (sample[i] === 0x00) return false;
    }
    return true;
  }
  return false;
}

export function getExtensionLabel(filename: string, mimeType: string): string {
  const fromName = filename.split('.').pop()?.trim().toUpperCase();
  if (fromName && fromName.length <= 5 && /^[A-Z0-9]+$/.test(fromName)) {
    return fromName;
  }
  const map: Record<string, string> = {
    'application/pdf': 'PDF',
    'image/jpeg': 'JPG',
    'image/png': 'PNG',
    'application/msword': 'DOC',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'DOCX',
    'application/vnd.ms-excel': 'XLS',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'XLSX',
    'text/plain': 'TXT',
    'text/csv': 'CSV',
  };
  return map[mimeType] || 'FILE';
}
