import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'
import { PRO1_COVER, PRO4_COVER, PRO6_COVER } from './projectAssets.js'

/**
 * homeData.js — Centralized homepage content and image references
 *
 * IMAGE POLICY:
 * All image references live here. Uses verified company site photography
 * paired with construction & civil engineering photography.
 */

// ─── Image Registry ────────────────────────────────────────────────────────────
export const IMAGES = {
  // Hero — full-width background
  hero: {
    src: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80&auto=format&fit=crop',
    alt: 'Large-scale construction site with cranes and structural steel',
    credit: 'Unsplash — Civil engineering construction site',
  },

  // Company Intro — editorial two-column image
  intro: {
    src: introCivilEngineers,
    alt: 'Civil engineers reviewing construction plans on an elevated bridge project site',
    credit: 'Right Way Commerce Private Limited — Editorial construction engineering imagery',
  },

  // Expertise service images
  expertise: {
    civilConstruction: {
      src: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=800&q=75&auto=format&fit=crop',
      alt: 'Civil construction reinforced concrete and steel structural work',
    },
    roadConstruction: {
      src: PRO6_COVER,
      alt: 'Road construction and bituminous paving works',
    },
    bridgeConstruction: {
      src: PRO1_COVER,
      alt: 'R.C.C. bridge construction over Chirubera River',
    },
    pccWorks: {
      src: PRO4_COVER,
      alt: 'Plain cement concrete (P.C.C.) road surface works',
    },
    constructionManagement: {
      src: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=800&q=75&auto=format&fit=crop',
      alt: 'Site engineers reviewing construction plans',
    },
    architecturalPlanning: {
      src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&q=75&auto=format&fit=crop',
      alt: 'Architectural drawings and planning tools',
    },
  },

  // Why Right Way — supporting imagery
  whyUs: {
    src: 'https://images.unsplash.com/photo-1565008447742-97f6f38c985c?w=1200&q=80&auto=format&fit=crop',
    alt: 'Structural steel and reinforced concrete civil construction site',
    credit: 'Unsplash — Structural civil construction',
  },
}

// ─── Expertise / Services shown on Homepage ────────────────────────────────────
export const EXPERTISE_ITEMS = [
  {
    id: 'civil-construction',
    slug: 'civil-construction',
    label: 'Civil Construction',
    desc: 'Residential, commercial and industrial civil construction delivered with engineering precision.',
    image: IMAGES.expertise.civilConstruction,
  },
  {
    id: 'road-construction',
    slug: 'road-construction',
    label: 'Road Construction',
    desc: 'Rural and urban road construction including bituminous and concrete surface work.',
    image: IMAGES.expertise.roadConstruction,
  },
  {
    id: 'bridge-construction',
    slug: 'bridge-construction',
    label: 'Bridge Construction',
    desc: 'RCC bridge construction over rivers and waterways for rural and urban connectivity.',
    image: IMAGES.expertise.bridgeConstruction,
  },
  {
    id: 'pcc-works',
    slug: 'pcc-works',
    label: 'PCC Works',
    desc: 'Plain cement concrete road and surface works for government and municipal projects.',
    image: IMAGES.expertise.pccWorks,
  },
  {
    id: 'construction-management',
    slug: 'construction-management',
    label: 'Construction Management',
    desc: 'End-to-end project management for large-scale construction programmes.',
    image: IMAGES.expertise.constructionManagement,
  },
  {
    id: 'architectural-planning',
    slug: 'architectural-planning',
    label: 'Architectural Planning',
    desc: 'Structural and architectural planning support for construction projects.',
    image: IMAGES.expertise.architecturalPlanning,
  },
]

// ─── Why Right Way pillars ─────────────────────────────────────────────────────
export const WHY_PILLARS = [
  {
    number: '01',
    title: 'Infrastructure Development',
    desc: 'We focus on building lasting infrastructure — roads, bridges, and civil structures — that serves communities across Jharkhand.',
  },
  {
    number: '02',
    title: 'Precise Construction Execution',
    desc: 'Every project is executed with strict adherence to specifications, timelines, and engineering standards.',
  },
  {
    number: '03',
    title: 'Quality-Focused Work',
    desc: 'Quality is not a deliverable at the end — it is embedded in every stage of planning, procurement, and construction.',
  },
  {
    number: '04',
    title: 'Professional Project Delivery',
    desc: 'We maintain professional conduct, transparent reporting, and responsive communication throughout each project lifecycle.',
  },
]

// ─── Experience Timeline (verified data only) ──────────────────────────────────
export const TIMELINE_ITEMS = [
  {
    year: '2010',
    label: 'Company Incorporated',
    desc: 'Right Way Commerce Private Limited was incorporated, establishing its registered office at Ground Floor, Swami Purnanand Colony, Kamre, Ratu, Ranchi, Jharkhand 835222, India.',
  },
  {
    year: '2017–18',
    label: 'Government Projects Delivered',
    desc: 'Executed RCC bridge construction over Chirubera River (Hazaribagh) and PCC road works under Zila Parishad Ranchi and Rahe Prakhand.',
  },
  {
    year: 'Ongoing',
    label: 'Continued Operations',
    desc: 'Continuing to deliver construction and infrastructure projects across Jharkhand with a commitment to quality and compliance.',
  },
]
