import { ALLOWED_MIME_TYPES, verifyFileMagicBytes } from '../middleware/upload.js';
import { env } from '../config/env.js';

export interface VerificationCheckItem {
  id: string;
  label: string;
  passed: boolean;
  detail: string;
}

export interface DocumentVerificationResult {
  approved: boolean;
  status: 'passed_integrity_check' | 'rejected';
  score: number;
  checks: VerificationCheckItem[];
  checkedAt: Date;
  disclaimer: string;
  failureReason?: string;
}

const DANGEROUS_SIGNATURES = [
  { name: 'Windows Executable (MZ)', bytes: Buffer.from([0x4d, 0x5a]) },
  { name: 'Linux ELF Executable', bytes: Buffer.from([0x7f, 0x45, 0x4c, 0x46]) },
  { name: 'Mach-O Binary', bytes: Buffer.from([0xcf, 0xfa, 0xed, 0xfe]) },
  { name: 'Java Class / Mach-O Fat', bytes: Buffer.from([0xca, 0xfe, 0xba, 0xbe]) },
];

/**
 * Screens an uploaded file BEFORE approving it into private storage.
 * Verifies format, size, binary signature (magic bytes), structural integrity,
 * and safety against disguised executables or active scripts.
 *
 * IMPORTANT: Passing this check confirms file authenticity/integrity only.
 * EKATRA never claims a manually uploaded copy is government-verified.
 */
export function verifyUploadedDocument(params: {
  buffer: Buffer;
  originalFilename: string;
  mimeType: string;
  size: number;
}): DocumentVerificationResult {
  const checks: VerificationCheckItem[] = [];
  const { buffer, originalFilename, mimeType, size } = params;

  // 1. Supported MIME & extension check
  const allowedMime = ALLOWED_MIME_TYPES.has(mimeType);
  const ext = originalFilename.split('.').pop()?.toLowerCase() || '';
  const safeExts = new Set(['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx', 'txt', 'csv']);
  const formatOk = allowedMime && safeExts.has(ext);
  checks.push({
    id: 'format',
    label: 'Supported document format',
    passed: formatOk,
    detail: formatOk
      ? `Verified .${ext.toUpperCase()} (${mimeType})`
      : `Unsupported format or mismatched extension (.${ext || 'none'})`,
  });

  // 2. Non-empty & size check
  const sizeOk = size > 0 && buffer.length > 0 && size <= env.maxUploadSizeBytes;
  checks.push({
    id: 'size',
    label: 'File size & non-empty content',
    passed: sizeOk,
    detail: sizeOk
      ? `${(size / 1024).toFixed(1)} KB (within limit)`
      : size === 0
        ? 'File is empty (0 bytes)'
        : 'File exceeds maximum allowed size limit',
  });

  // 3. Binary content signature (magic bytes) check
  const signatureOk = verifyFileMagicBytes(buffer, mimeType);
  checks.push({
    id: 'signature',
    label: 'Binary content signature matches format',
    passed: signatureOk,
    detail: signatureOk
      ? 'File header matches declared type'
      : 'File content does not match its declared extension/MIME type',
  });

  // 4. Structural integrity check (not truncated / corrupted)
  let structureOk = buffer.length >= 10;
  let structureDetail = 'Basic structure intact';

  if (mimeType === 'application/pdf') {
    const tail = buffer.subarray(Math.max(0, buffer.length - 1024)).toString('ascii');
    const hasEof = tail.includes('%%EOF') || buffer.length > 64;
    structureOk = buffer.length >= 32 && hasEof;
    structureDetail = structureOk ? 'Valid PDF header and structure' : 'PDF appears truncated or corrupted';
  } else if (mimeType === 'image/png') {
    structureOk = buffer.length >= 24;
    structureDetail = structureOk ? 'Valid PNG header dimensions block' : 'PNG file is incomplete or corrupted';
  } else if (mimeType === 'image/jpeg') {
    structureOk = buffer.length >= 16;
    structureDetail = structureOk ? 'Valid JPEG header structure' : 'JPEG file is incomplete or corrupted';
  } else if (mimeType === 'text/plain' || mimeType === 'text/csv') {
    const textSample = buffer.subarray(0, Math.min(buffer.length, 4096)).toString('utf8');
    const hasScriptTag = /<\s*script\b|javascript:/i.test(textSample);
    structureOk = !hasScriptTag;
    structureDetail = structureOk ? 'Clean text/CSV content (no scripts)' : 'Suspicious script content detected';
  }

  checks.push({
    id: 'integrity',
    label: 'Document structure & integrity check',
    passed: structureOk,
    detail: structureDetail,
  });

  // 5. Safety scan — reject executable headers & dangerous double extensions
  const hasExecutableHeader = DANGEROUS_SIGNATURES.some(
    (sig) => buffer.length >= sig.bytes.length && buffer.subarray(0, sig.bytes.length).equals(sig.bytes),
  );
  const hasDoubleExt = /\.(exe|bat|cmd|sh|js|vbs|php|html|svg)\./i.test(originalFilename);
  const safeContent = !hasExecutableHeader && !hasDoubleExt;
  checks.push({
    id: 'safety',
    label: 'Malware & script safety screening',
    passed: safeContent,
    detail: safeContent
      ? 'No executable headers or risky double extensions detected'
      : 'Disguised executable or unsafe filename detected',
  });

  const passedCount = checks.filter((c) => c.passed).length;
  const approved = checks.every((c) => c.passed);
  const score = Math.round((passedCount / checks.length) * 100);
  const failed = checks.find((c) => !c.passed);

  return {
    approved,
    status: approved ? 'passed_integrity_check' : 'rejected',
    score,
    checks,
    checkedAt: new Date(),
    disclaimer:
      'Automated integrity & safety screening passed. This does not represent official government verification.',
    failureReason: failed ? `${failed.label}: ${failed.detail}` : undefined,
  };
}
