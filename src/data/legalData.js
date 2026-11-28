import { COMPANY } from './company.js'

/**
 * legalData.js — Centralized corporate legal, registration, and document visibility config
 *
 * SECURITY & VISIBILITY POLICY:
 * - Do NOT expose uploaded certificate files automatically.
 * - Preview and download actions render ONLY when `isFilePublic: true` (or
 *   `isDownloadApproved: true`) AND a verified `fileUrl` is configured.
 * - When `isFilePublic` is false, UI renders only the approved registration fields.
 */

export const LEGAL_HERO_IMAGE = {
  src: 'https://images.unsplash.com/photo-1486325212027-8081e485255e?w=1920&q=80&auto=format&fit=crop',
  alt: 'Corporate architecture and infrastructure governance',
}

export const LEGAL_PROFILE_ROWS = [
  { label: 'Legal Name', value: COMPANY.legalName },
  { label: 'Company Type', value: COMPANY.companyType },
  { label: 'Incorporation Date', value: COMPANY.incorporationDate },
  {
    label: 'Registered Office',
    value: 'Ground Floor, Swami Purnanand Colony, Kamre, Ratu, Ranchi, Jharkhand, India',
  },
  { label: 'Director', value: COMPANY.director },
]

export const REGISTRATION_RECORDS = [
  {
    id: 'certificate-of-incorporation',
    title: 'Certificate of Incorporation',
    category: 'Corporate Registration',
    issuingAuthority: null, // Populate only if verified authority string is supplied
    issueDate: COMPANY.incorporationDate,
    summary:
      'Incorporation record establishing Right Way Commerce Private Limited as a Private Limited Company under Indian corporate registration records.',
    approvedFields: [
      { label: 'Legal Name', value: COMPANY.legalName },
      { label: 'Company Type', value: COMPANY.companyType },
      { label: 'Incorporation Date', value: COMPANY.incorporationDate },
      { label: 'Registered Jurisdiction', value: COMPANY.location },
    ],
    // Configurable public visibility — kept restricted by default
    isFilePublic: false,
    isDownloadApproved: false,
    fileUrl: null,
  },
  {
    id: 'gst-registration',
    title: 'GST Registration',
    category: 'Tax Registration',
    issuingAuthority: null, // Populate only if verified authority string is supplied
    issueDate: null,
    summary:
      'Goods and Services Tax (GST) registration record under Regular taxpayer classification for operations in Jharkhand.',
    approvedFields: [
      { label: 'GSTIN', value: '20AAECR8005R1Z7' },
      { label: 'Legal Name', value: COMPANY.legalName },
      { label: 'Constitution', value: COMPANY.companyType },
      { label: 'Registration Type', value: 'Regular' },
      { label: 'State', value: 'Jharkhand' },
    ],
    // Configurable public visibility — kept restricted by default
    isFilePublic: false,
    isDownloadApproved: false,
    fileUrl: null,
  },
]

export const COMPLIANCE_NOTE =
  'Registration and company information is presented for corporate identification purposes.'
