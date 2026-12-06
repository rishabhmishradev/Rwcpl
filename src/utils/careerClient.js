import {
  MAX_RESUME_BYTES,
  MAX_RESUME_LABEL,
  RESUME_ALLOWED_EXTENSIONS,
} from '../../shared/careersCatalog'

export const EMAIL_INPUT_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validateSelectedResumeFile(file) {
  if (!file) return { valid: true, error: '' }

  const name = String(file.name || '').trim()
  const dotIdx = name.lastIndexOf('.')
  const ext = dotIdx >= 0 ? name.slice(dotIdx).toLowerCase() : ''

  if (!RESUME_ALLOWED_EXTENSIONS.includes(ext)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload PDF, DOC, DOCX, JPG, or PNG.',
    }
  }

  if (typeof file.size !== 'number' || file.size <= 0) {
    return { valid: false, error: 'Selected file appears to be empty.' }
  }

  if (file.size > MAX_RESUME_BYTES) {
    return {
      valid: false,
      error: `Resume file must be ${MAX_RESUME_LABEL} or smaller so it can be attached in email.`,
    }
  }

  return { valid: true, error: '' }
}

export function formatFileSize(bytes) {
  if (!bytes || bytes < 1024) return `${bytes || 0} B`
  const kb = bytes / 1024
  if (kb < 1024) return `${Math.round(kb)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result || '')
      const commaIdx = result.indexOf(',')
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result
      if (!base64) {
        reject(new Error('Could not read the selected resume file.'))
        return
      }
      resolve({
        filename: file.name,
        mimeType: file.type || 'application/octet-stream',
        base64,
      })
    }
    reader.onerror = () => reject(new Error('Failed to read the selected resume file.'))
    reader.readAsDataURL(file)
  })
}

export async function submitCareerApplication({
  application,
  resumeFile = null,
  honeypot = '',
  formLoadedAt,
}) {
  let resumePayload = null
  if (resumeFile) {
    const check = validateSelectedResumeFile(resumeFile)
    if (!check.valid) {
      throw new Error(check.error)
    }
    resumePayload = await readFileAsBase64(resumeFile)
  }

  const response = await fetch('/api/career-application', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...application,
      resume: resumePayload,
      _hp: honeypot,
      formLoadedAt,
    }),
  })

  const payload = await response.json().catch(() => ({}))
  if (!response.ok || payload?.delivered !== true) {
    throw new Error(
      payload?.error ||
        'Unable to submit your career application right now. Please try again.'
    )
  }

  return payload
}
