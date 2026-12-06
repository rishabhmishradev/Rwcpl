import path from 'node:path'
import {
  MAX_RESUME_BYTES,
  MAX_RESUME_LABEL,
  RESUME_ALLOWED_EXTENSIONS,
} from '../../shared/careersCatalog.js'

const CANONICAL_MIME_BY_EXT = {
  '.pdf': 'application/pdf',
  '.doc': 'application/msword',
  '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
}

function hasMagicSignature(buffer, ext) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return false

  switch (ext) {
    case '.pdf':
      // %PDF-
      return buffer.subarray(0, 5).toString('ascii') === '%PDF-'
    case '.doc':
      // OLE2 Compound Document header D0 CF 11 E0 A1 B1 1A E1
      return (
        buffer.length >= 8 &&
        buffer[0] === 0xd0 &&
        buffer[1] === 0xcf &&
        buffer[2] === 0x11 &&
        buffer[3] === 0xe0 &&
        buffer[4] === 0xa1 &&
        buffer[5] === 0xb1 &&
        buffer[6] === 0x1a &&
        buffer[7] === 0xe1
      )
    case '.docx':
      // ZIP local file header PK\x03\x04
      return (
        buffer[0] === 0x50 &&
        buffer[1] === 0x4b &&
        buffer[2] === 0x03 &&
        buffer[3] === 0x04
      )
    case '.png':
      return (
        buffer.length >= 8 &&
        buffer[0] === 0x89 &&
        buffer[1] === 0x50 &&
        buffer[2] === 0x4e &&
        buffer[3] === 0x47 &&
        buffer[4] === 0x0d &&
        buffer[5] === 0x0a &&
        buffer[6] === 0x1a &&
        buffer[7] === 0x0a
      )
    case '.jpg':
    case '.jpeg':
      return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
    default:
      return false
  }
}

/**
 * Sanitizes an uploaded filename strictly without trusting path segments.
 */
export function sanitizeResumeFilename(rawName) {
  const baseName = path.basename(String(rawName || '').replace(/\\/g, '/')).trim()
  const ext = path.extname(baseName).toLowerCase()
  const stemRaw = baseName.slice(0, baseName.length - ext.length)
  const safeStem = stemRaw
    .replace(/[^A-Za-z0-9._-]+/g, '_')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 80)

  const finalStem = safeStem || 'candidate_resume'
  return {
    ext,
    filename: `${finalStem}${ext}`,
  }
}

export function formatBytesLabel(bytes) {
  if (bytes < 1024) return `${bytes} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * Validates and normalizes an uploaded Base64 resume file with extension, size,
 * Base64 integrity, and binary magic-byte signature verification.
 */
export function validateResumeFile(rawResume) {
  if (!rawResume || typeof rawResume !== 'object' || Array.isArray(rawResume)) {
    return { valid: false, error: 'Invalid resume file payload.' }
  }

  const { ext, filename } = sanitizeResumeFilename(rawResume.filename)
  if (!RESUME_ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: 'Resume must be a PDF, DOC, DOCX, JPG, or PNG file.',
    }
  }

  let base64Input = String(rawResume.base64 || '').trim()
  if (base64Input.startsWith('data:')) {
    const commaIdx = base64Input.indexOf(',')
    if (commaIdx === -1) {
      return { valid: false, error: 'Malformed uploaded resume encoding.' }
    }
    base64Input = base64Input.slice(commaIdx + 1)
  }

  const normalizedBase64 = base64Input.replace(/\s+/g, '')
  if (!normalizedBase64 || normalizedBase64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(normalizedBase64)) {
    return { valid: false, error: 'Uploaded resume data is corrupted. Please re-select the file.' }
  }

  // Quick pre-decode upper-bound check to reject oversized payloads early
  const estimatedBytes = Math.floor((normalizedBase64.length * 3) / 4)
  if (estimatedBytes > MAX_RESUME_BYTES + 1024) {
    return {
      valid: false,
      error: `Resume file exceeds the maximum allowed size of ${MAX_RESUME_LABEL}.`,
    }
  }

  const buffer = Buffer.from(normalizedBase64, 'base64')
  if (buffer.length === 0) {
    return { valid: false, error: 'Uploaded resume file appears to be empty.' }
  }
  if (buffer.length > MAX_RESUME_BYTES) {
    return {
      valid: false,
      error: `Resume file exceeds the maximum allowed size of ${MAX_RESUME_LABEL}.`,
    }
  }

  if (!hasMagicSignature(buffer, ext)) {
    return {
      valid: false,
      error: `Uploaded file content does not match a genuine ${ext.toUpperCase()} document.`,
    }
  }

  const canonicalBase64 = buffer.toString('base64')

  return {
    valid: true,
    data: {
      filename,
      mimeType: CANONICAL_MIME_BY_EXT[ext],
      base64: canonicalBase64,
      sizeBytes: buffer.length,
      sizeLabel: formatBytesLabel(buffer.length),
    },
  }
}
