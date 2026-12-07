import {
  PRO1_COVER,
  PRO4_COVER,
  PRO6_COVER,
  PROJECT_MEDIA_BY_FOLDER,
} from './projectAssets.js'
import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'

/**
 * servicesData.js — Centralized services content and image references
 *
 * IMAGE POLICY:
 * Temporary construction photography references live here for easy replacement
 * when official RWCPL photographs are supplied.
 *
 * CONTENT POLICY:
 * Descriptions stay concise and grounded in the company's service areas.
 * Do not invent technical specifications, certifications, project capacities,
 * equipment inventories, or contractual guarantees.
 */

export const SERVICES_HERO_IMAGE = {
  src: PRO6_COVER,
  alt: 'Bituminous road construction and infrastructure engineering works by RWCPL',
}

export const SERVICES_LIST = [
  {
    number: '01',
    id: 'civil-construction',
    slug: 'civil-construction',
    title: 'Civil Construction',
    shortDesc:
      'Foundational building and structural construction services supporting public, commercial, and institutional infrastructure.',
    overview: [
      'Civil construction forms a core area of operations for Right Way Commerce Private Limited. We undertake general civil works covering structural foundations, concrete frameworks, masonry, and site development.',
      'Our teams work from approved drawings and project schedules to deliver disciplined on-site execution across urban and regional locations in Jharkhand.',
    ],
    scopeTitle: 'Key Work Areas',
    scopeItems: [
      'Substructure and foundation works',
      'Reinforced concrete and structural building works',
      'Masonry, plastering, and civil finishing activities',
      'Site preparation, drainage, and allied civil structures',
    ],
    image: {
      src: PROJECT_MEDIA_BY_FOLDER.pro11.cover,
      alt: 'Completed Modern Bus Stand civil construction building work',
    },
  },
  {
    number: '02',
    id: 'road-construction',
    slug: 'road-construction',
    title: 'Road Construction',
    shortDesc:
      'Roadway and transportation infrastructure works supporting regional connectivity across urban and rural corridors.',
    overview: [
      'Right Way Commerce Private Limited executes road construction works aimed at strengthening regional and local transportation links. Our scope covers earthwork preparation, sub-base and base laying, and surface paving works.',
      'Working in coordination with public departments and local authorities, we focus on orderly site execution along active and developing corridors.',
    ],
    scopeTitle: 'Key Work Areas',
    scopeItems: [
      'Route clearing, earthwork, and subgrade preparation',
      'Granular sub-base and aggregate base course works',
      'Surface laying, shoulder formation, and road alignment works',
      'Roadside drainage and culvert integration works',
    ],
    image: {
      src: PRO6_COVER,
      alt: 'Road construction and bituminous paving infrastructure works',
    },
  },
  {
    number: '03',
    id: 'bridge-construction',
    slug: 'bridge-construction',
    title: 'Bridge Construction',
    shortDesc:
      'Reinforced concrete bridge and structural crossing works built to connect communities across waterways and terrain.',
    overview: [
      'Bridge construction requires careful coordination across foundations, abutments, piers, and deck structures. Our company has experience executing R.C.C. bridge infrastructure connecting rural settlements across river crossings.',
      'Verified company records include the construction of an R.C.C. bridge over the Chirubera River between Simarbera and Chirubera under the R.D.D. (R.W.A.) Works Division, Hazaribagh (2017–2018).',
    ],
    scopeTitle: 'Key Work Areas',
    scopeItems: [
      'Bridge substructure, abutment, and pier construction',
      'Reinforced Cement Concrete (R.C.C.) superstructure works',
      'Wing walls, approach embankments, and protection works',
      'Cross-drainage and waterway crossing structures',
    ],
    image: {
      src: PROJECT_MEDIA_BY_FOLDER.pro14.cover,
      alt: 'Completed reinforced concrete bridge construction over river',
    },
  },
  {
    number: '04',
    id: 'pcc-work',
    slug: 'pcc-work',
    aliasSlugs: ['pcc-works'],
    title: 'PCC Work',
    shortDesc:
      'Plain Cement Concrete paving, street concretisation, and durable surface works for municipal and rural routes.',
    overview: [
      'Plain Cement Concrete (P.C.C.) work provides durable, low-maintenance surfaces for local roads, village link routes, and urban streets. Right Way Commerce Private Limited carries out P.C.C. road and surface construction works across Jharkhand.',
      'Historical project references include Kalikaran work at South Samaj Street (1800 feet) under Zila Parishad Ranchi (2017–2018) and P.C.C. road construction from Kolama Kala Road to Simartand in Rahe Prakhand.',
    ],
    scopeTitle: 'Key Work Areas',
    scopeItems: [
      'Base preparation, levelling, and formwork setup',
      'Plain Cement Concrete (P.C.C.) mixing, placement, and compaction',
      'Street concretisation (Kalikaran) and rural road paving',
      'Joint finishing, curing, and edge protection works',
    ],
    image: {
      src: PROJECT_MEDIA_BY_FOLDER.pro17.cover,
      alt: 'Completed concrete surface and P.C.C. road construction work',
    },
  },
  {
    number: '05',
    id: 'construction-management',
    slug: 'construction-management',
    title: 'Construction Management',
    shortDesc:
      'Structured planning, site coordination, and progress oversight across construction and infrastructure assignments.',
    overview: [
      'Effective construction management aligns field teams, material supply, and work schedules with project milestones. Right Way Commerce Private Limited oversees site coordination from mobilization through project completion.',
      'Our management workflow emphasizes clear site supervision, resource scheduling, and regular progress documentation.',
    ],
    scopeTitle: 'Key Work Areas',
    scopeItems: [
      'Work sequencing and site mobilization planning',
      'Material scheduling and vendor coordination',
      'Daily site supervision and workforce deployment',
      'Progress tracking, measurement records, and reporting',
    ],
    image: {
      src: introCivilEngineers,
      alt: 'Construction site supervision and project management team',
    },
  },
  {
    number: '06',
    id: 'architectural-planning',
    slug: 'architectural-planning',
    title: 'Architectural Planning',
    shortDesc:
      'Architectural modelling, layout development, and technical planning support prior to and during site execution.',
    overview: [
      'Clear planning and architectural modelling establish the blueprint for dependable construction. We support spatial layout planning, drawing review, and technical coordination before field execution begins.',
      'By aligning architectural intent with practical site conditions, planning helps reduce rework and supports orderly execution.',
    ],
    scopeTitle: 'Key Work Areas',
    scopeItems: [
      'Site layout and functional space planning',
      'Architectural modelling and conceptual visualization support',
      'Working drawing coordination with civil execution teams',
      'Pre-construction feasibility and layout review',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1100&q=80&auto=format&fit=crop',
      alt: 'Architectural planning drawings and modelling workspace',
    },
  },
]

export const STRUCTURED_APPROACH = [
  {
    number: '01',
    title: 'Planning',
    description:
      'Reviewing site conditions, drawings, quantities, and work sequences prior to field mobilization.',
    icon: 'Compass',
  },
  {
    number: '02',
    title: 'Coordination',
    description:
      'Aligning engineering oversight, material procurement, and site teams for uninterrupted workflow.',
    icon: 'GitMerge',
  },
  {
    number: '03',
    title: 'Execution',
    description:
      'Carrying out civil, road, bridge, and concrete works in line with project drawings and site instructions.',
    icon: 'HardHat',
  },
  {
    number: '04',
    title: 'Quality Focus',
    description:
      'Maintaining attention to material suitability, workmanship, curing, and finish throughout construction.',
    icon: 'CheckSquare',
  },
]
