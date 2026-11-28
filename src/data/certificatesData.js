import { COMPANY } from './company.js'

/**
 * certificatesData.js — Centralized certificate & corporate document catalog for /certificates
 *
 * SECURITY & PUBLICATION POLICY:
 * - Only display documents explicitly marked `isApprovedForPublicGallery: true`.
 * - Do NOT expose confidential documents (such as PAN) or personal information
 *   without explicit verification and approval.
 * - `Download Document` renders ONLY when `isDownloadApproved: true` AND `fileUrl`
 *   points to an existing verified public asset.
 * - Do not invent issuing authorities, issue dates, or registration numbers.
 */

export const CERTIFICATES_HERO_IMAGE = {
  src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1920&q=80&auto=format&fit=crop',
  alt: 'Architectural documentation and corporate planning records',
}

export const CERTIFICATES_INTRO = {
  eyebrow: 'Document Archive',
  heading: 'Corporate Documentation',
  paragraphs: [
    'This section presents selected corporate registration records and supporting documentation for Right Way Commerce Private Limited.',
    'Documents displayed below are limited to verified records approved for public corporate identification. Additional supporting certificates will be added only upon verification and publication approval.',
  ],
}

export const CERTIFICATE_CATEGORIES = [
  'All Documents',
  'Corporate Documents',
  'Tax Registration',
  'Company Identity',
]

export const ALL_CERTIFICATE_RECORDS = [
  {
    id: 'certificate-of-incorporation',
    title: 'Certificate of Incorporation',
    category: 'Corporate Documents',
    issuingAuthority: null, // Populate only if verified from the uploaded document
    issueDate: COMPANY.incorporationDate,
    summary:
      'Corporate incorporation record establishing Right Way Commerce Private Limited as a Private Limited Company.',
    approvedDetails: [
      { label: 'Legal Name', value: COMPANY.legalName },
      { label: 'Company Type', value: COMPANY.companyType },
      { label: 'Incorporation Date', value: COMPANY.incorporationDate },
      { label: 'Registered Office', value: COMPANY.fullAddress },
    ],
    thumbnailUrl: null,
    fileUrl: null,
    fileType: 'pdf',
    isApprovedForPublicGallery: true,
    isDownloadApproved: false,
  },
  {
    id: 'gst-registration-certificate',
    title: 'GST Registration Certificate',
    category: 'Tax Registration',
    issuingAuthority: null, // Populate only if verified from the uploaded document
    issueDate: null,
    summary:
      'Goods and Services Tax (GST) registration record under Regular taxpayer classification for Jharkhand.',
    approvedDetails: [
      { label: 'GSTIN', value: '20AAECR8005R1Z7' },
      { label: 'Legal Name', value: COMPANY.legalName },
      { label: 'Constitution', value: COMPANY.companyType },
      { label: 'Registration Type', value: 'Regular' },
      { label: 'State', value: 'Jharkhand' },
    ],
    thumbnailUrl: null,
    fileUrl: null,
    fileType: 'pdf',
    isApprovedForPublicGallery: true,
    isDownloadApproved: false,
  },
  {
    id: 'pan-document',
    title: 'Permanent Account Number (PAN)',
    category: 'Company Identity',
    issuingAuthority: null,
    issueDate: null,
    summary: 'Company tax identity record.',
    approvedDetails: [],
    thumbnailUrl: null,
    fileUrl: null,
    fileType: 'pdf',
    // Excluded from public gallery until verified and explicitly approved for publication
    isApprovedForPublicGallery: false,
    isDownloadApproved: false,
  },
]

// Publicly visible documents strictly filtered by explicit approval flag
export const APPROVED_CERTIFICATES = ALL_CERTIFICATE_RECORDS.filter(
  (doc) => doc.isApprovedForPublicGallery === true
)
