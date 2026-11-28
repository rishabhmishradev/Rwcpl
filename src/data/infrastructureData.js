import { COMPANY } from './company.js'
import {
  PRO1_COVER,
  PRO4_COVER,
  PRO6_COVER,
  PROJECT_MEDIA_BY_FOLDER,
} from './projectAssets.js'
import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'

/**
 * infrastructureData.js — Centralized content & image references for /infrastructure
 *
 * CONTENT POLICY:
 * - Do not invent machinery, equipment inventories, workforce strength, or technical capacity.
 * - Capability categories below reflect the company's supplied service areas, not
 *   independently verified technical qualifications.
 * - The four-stage workflow represents a general construction workflow.
 */

export const INFRASTRUCTURE_HERO_IMAGE = {
  src: PRO1_COVER,
  alt: 'R.C.C. Bridge infrastructure engineering and construction site',
}

export const INFRASTRUCTURE_OVERVIEW_IMAGE = {
  src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1100&q=80&auto=format&fit=crop',
  alt: 'Structural construction and civil engineering works',
}

export const INFRASTRUCTURE_INTRO = {
  eyebrow: 'Overview',
  heading: 'Built Around Construction Expertise.',
  paragraphs: [
    `${COMPANY.legalName}, incorporated on ${COMPANY.incorporationDate} and based in ${COMPANY.location}, is engaged in construction and infrastructure-related activities across Jharkhand.`,
    'The company’s work focuses on civil construction, road infrastructure, R.C.C. bridge construction, plain cement concrete (P.C.C.) works, construction management, and architectural planning, guided by structured preparation and attention to execution.',
  ],
}

// Six capability categories based on supplied service areas
export const CAPABILITY_SECTIONS = [
  {
    number: '01',
    id: 'civil-construction',
    title: 'Civil Construction',
    serviceSlug: 'civil-construction',
    description:
      'Foundational civil construction activities covering structural frameworks, concrete works, masonry, and general site construction supporting institutional, commercial, and public works.',
    focusPoints: [
      'Substructure and foundation construction',
      'Structural concrete and masonry execution',
      'Site development and allied civil works',
    ],
    image: {
      src: PROJECT_MEDIA_BY_FOLDER.pro13.cover,
      alt: 'Civil construction RCC structural work',
    },
  },
  {
    number: '02',
    id: 'road-infrastructure',
    title: 'Road Infrastructure',
    serviceSlug: 'road-construction',
    description:
      'Road construction and surface development activities aimed at improving connectivity along rural and urban corridors through organized subgrade preparation and paving works.',
    focusPoints: [
      'Route clearing, earthwork, and subgrade formation',
      'Base preparation and carriageway surfacing',
      'Road alignment and roadside drainage works',
    ],
    image: {
      src: PRO6_COVER,
      alt: 'Road infrastructure bituminous construction work',
    },
  },
  {
    number: '03',
    id: 'bridge-construction',
    title: 'Bridge Construction',
    serviceSlug: 'bridge-construction',
    description:
      'Reinforced concrete bridge and waterway crossing construction supporting regional connectivity, including verified historical reference work over the Chirubera River in Hazaribagh (2017–2018).',
    focusPoints: [
      'Abutment, pier, and substructure concrete works',
      'Reinforced Cement Concrete (R.C.C.) deck and superstructure works',
      'Approach embankments and protective works',
    ],
    image: {
      src: PRO1_COVER,
      alt: 'R.C.C. bridge infrastructure work',
    },
  },
  {
    number: '04',
    id: 'pcc-work',
    title: 'PCC Work',
    serviceSlug: 'pcc-work',
    description:
      'Plain Cement Concrete (P.C.C.) road and street surfacing works suited for durable rural and municipal thoroughfares, reflecting historical works in Ranchi and Rahe Prakhand.',
    focusPoints: [
      'Base levelling, compaction, and formwork preparation',
      'Plain cement concrete placement and finishing',
      'Curing practices and edge protection works',
    ],
    image: {
      src: PRO4_COVER,
      alt: 'Plain cement concrete road surface construction',
    },
  },
  {
    number: '05',
    id: 'construction-management',
    title: 'Construction Management',
    serviceSlug: 'construction-management',
    description:
      'Project-level planning, site coordination, and progress supervision aimed at keeping materials, field schedules, and on-site execution aligned from mobilization through completion.',
    focusPoints: [
      'Work sequencing and site scheduling',
      'On-site supervision and workforce coordination',
      'Progress tracking and project documentation',
    ],
    image: {
      src: introCivilEngineers,
      alt: 'Construction management and site oversight team',
    },
  },
  {
    number: '06',
    id: 'architectural-planning',
    title: 'Architectural Planning',
    serviceSlug: 'architectural-planning',
    description:
      'Architectural modelling and spatial planning activities that support layout review, drawing coordination, and practical preparation prior to civil execution.',
    focusPoints: [
      'Site layout and functional planning',
      'Architectural modelling and conceptual visualization',
      'Drawing alignment with civil site teams',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1100&q=80&auto=format&fit=crop',
      alt: 'Architectural planning drawings and design review',
    },
  },
]

// General four-stage construction workflow (presented as a general workflow)
export const WORK_PROCESS_STAGES = [
  {
    step: '01',
    title: 'Planning',
    description:
      'Reviewing drawings, site layout requirements, material quantities, and sequence of activities before mobilization.',
    icon: 'Compass',
  },
  {
    step: '02',
    title: 'Preparation',
    description:
      'Organizing site access, setting out levels, aligning materials, and readying field teams for construction.',
    icon: 'ClipboardList',
  },
  {
    step: '03',
    title: 'Execution',
    description:
      'Carrying out civil, road, bridge, or concrete works methodically in line with project specifications.',
    icon: 'HardHat',
  },
  {
    step: '04',
    title: 'Delivery',
    description:
      'Completing finishing checks, measurement records, and orderly handover upon work completion.',
    icon: 'CheckSquare',
  },
]

export const PROJECT_PREVIEW_CONTENT = {
  eyebrow: 'Portfolio Preview',
  heading: 'Experience Across Construction Work.',
  description:
    'Right Way Commerce Private Limited’s portfolio spans civil, bridge, road, and P.C.C. infrastructure works in Jharkhand. Verified project details and original site photographs will be published in our complete project portfolio.',
  image: {
    src: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=1100&q=80&auto=format&fit=crop',
    alt: 'Construction site engineering environment',
  },
}
