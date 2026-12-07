import { COMPANY } from './company.js'
import {
  PRO1_COVER,
  PRO4_COVER,
  PRO6_COVER,
  PROJECT_MEDIA_BY_FOLDER,
} from './projectAssets.js'
import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'

/**
 * experienceData.js — Centralized content & image references for /experience
 *
 * CONTENT POLICY:
 * - Only include verified milestones: 2010 (19 May 2010 incorporation) and
 *   2017–2018 (company-provided historical project references).
 * - Do not claim project volumes, financial values, workforce numbers,
 *   years of expertise in individual services, or unverified technical achievements.
 * - Do not populate fictional project cards; full portfolio materials will be
 *   added in the final project-content phase.
 */

export const EXPERIENCE_HERO_IMAGE = {
  src: PROJECT_MEDIA_BY_FOLDER.pro14.cover,
  alt: 'Completed R.C.C. bridge civil infrastructure project executed by RWCPL',
}

export const EXPERIENCE_JOURNEY_MILESTONES = [
  {
    year: '2010',
    title: 'Company Incorporation',
    description: `${COMPANY.legalName} was incorporated on ${COMPANY.incorporationDate}.`,
    meta: `Registered Office: ${COMPANY.fullAddress} · ${COMPANY.companyType}`,
  },
  {
    year: '2017–2018',
    title: 'Historical Project References',
    description:
      'Company-provided records include construction-related project references from this period.',
    meta: 'Public infrastructure and civil works references in Jharkhand',
  },
]

export const EXPERIENCE_DOMAINS = [
  {
    number: '01',
    title: 'Civil Construction',
    slug: 'civil-construction',
    summary:
      'Engagement in civil construction activities spanning foundations, structural concrete works, masonry, and allied site development.',
    image: {
      src: PROJECT_MEDIA_BY_FOLDER.pro11.cover,
      alt: 'Completed Modern Bus Stand civil construction work',
    },
  },
  {
    number: '02',
    title: 'Bridge Construction',
    slug: 'bridge-construction',
    summary:
      'Experience encompassing reinforced concrete (R.C.C.) bridge and waterway crossing construction supporting regional connectivity.',
    image: {
      src: PROJECT_MEDIA_BY_FOLDER.pro15.cover,
      alt: 'Completed R.C.C. Bridge and road approach infrastructure',
    },
  },
  {
    number: '03',
    title: 'Road Construction',
    slug: 'road-construction',
    summary:
      'Construction activities covering roadway preparation, sub-base and base laying, and surface paving along local and regional corridors.',
    image: {
      src: PRO6_COVER,
      alt: 'Bituminous road construction works',
    },
  },
  {
    number: '04',
    title: 'PCC Work',
    slug: 'pcc-work',
    summary:
      'Plain Cement Concrete (P.C.C.) road surfacing and street concretisation works suited for municipal and rural thoroughfares.',
    image: {
      src: PRO4_COVER,
      alt: 'Plain cement concrete road surface work',
    },
  },
  {
    number: '05',
    title: 'Construction Management',
    slug: 'construction-management',
    summary:
      'Project-level scheduling, site coordination, and supervision connecting technical planning with field execution.',
    image: {
      src: introCivilEngineers,
      alt: 'Construction site coordination and supervision team',
    },
  },
  {
    number: '06',
    title: 'Architectural Planning',
    slug: 'architectural-planning',
    summary:
      'Architectural modelling and spatial planning activities supporting layout preparation and drawing coordination prior to execution.',
    image: {
      src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1000&q=80&auto=format&fit=crop',
      alt: 'Architectural planning drawings and design review',
    },
  },
]

export const HISTORICAL_WORK_SUMMARY = {
  eyebrow: 'Historical Work References',
  heading: 'Documented Construction References',
  description:
    'Company-supplied records reflect historical civil, R.C.C. bridge, and P.C.C. construction works in Jharkhand. Complete project documentation, original site photographs, and detailed project write-ups will be published in our dedicated Project Portfolio.',
}

// General work principles (not verified claims about company-specific processes)
export const EXPERIENCE_APPROACH_PRINCIPLES = [
  {
    number: '01',
    title: 'Planning & Preparation',
    description:
      'Reviewing drawings, site conditions, and work sequences ahead of field mobilization so construction stages are clearly mapped.',
    icon: 'Compass',
  },
  {
    number: '02',
    title: 'Construction Execution',
    description:
      'Carrying out civil, structural, road, and concrete activities methodically in alignment with project requirements.',
    icon: 'HardHat',
  },
  {
    number: '03',
    title: 'Coordination',
    description:
      'Maintaining communication across engineering planning, material supply, and on-site supervision throughout project progress.',
    icon: 'GitMerge',
  },
  {
    number: '04',
    title: 'Quality Focus',
    description:
      'Paying ongoing attention to material suitability, workmanship, curing, and finish at each stage of work.',
    icon: 'CheckSquare',
  },
]
