import { COMPANY } from './company.js'
import { PRO1_COVER } from './projectAssets.js'
import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'

/**
 * aboutData.js — Centralized content and image references for the About Us page.
 *
 * IMAGE POLICY:
 * Construction photography references paired with official RWCPL project imagery.
 */

export const ABOUT_IMAGES = {
  hero: {
    src: PRO1_COVER,
    alt: 'R.C.C. Bridge construction over Chirubera River — RWCPL',
  },
  overview: {
    src: introCivilEngineers,
    alt: 'Civil engineers reviewing construction drawings on bridge infrastructure site',
  },
  approach: {
    src: 'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1100&q=80&auto=format&fit=crop',
    alt: 'Architectural and structural planning drawings',
  },
}

// Verified corporate facts only
export const CORPORATE_FACTS = [
  { label: 'Legal Name', value: COMPANY.legalName },
  { label: 'Company Type', value: COMPANY.companyType },
  { label: 'Incorporation Date', value: COMPANY.incorporationDate },
  { label: 'Registered Location', value: COMPANY.location },
  { label: 'Director', value: COMPANY.director },
]

// Verified timeline milestones only (2010 and 2017–2018)
export const JOURNEY_MILESTONES = [
  {
    period: '2010',
    tag: 'Incorporation',
    title: 'Incorporation of Right Way Commerce Private Limited',
    summary:
      'Right Way Commerce Private Limited was incorporated on 19 May 2010 as a Private Limited Company based in Ranchi, Jharkhand, India.',
    details: [
      'Registered Location: Ranchi, Jharkhand, India',
      'Company Type: Private Limited Company',
    ],
  },
  {
    period: '2017–2018',
    tag: 'Historical Project References',
    title: 'Public Infrastructure & Civil Works in Jharkhand',
    summary:
      'Company-supplied project references from 2017–2018 reflect civil, bridge, and road construction works across Ranchi and Hazaribagh districts.',
    details: [
      'Construction of R.C.C. Bridge over Chirubera River between Simarbera and Chirubera — R.D.D. (R.W.A.) Works Division, Hazaribagh (2017–2018)',
      'Kalikaran Work at South Samaj Street, 1800 feet — Zila Parishad Ranchi (2017–2018)',
      'Construction of Rahe Prakhand in Kolama Kala Road to Simartand P.C.C. Work — N.R.E.P-1 Ranchi (2018–2019)',
    ],
  },
]

// Proposed corporate statements (not verified historical company quotations)
export const VISION_MISSION = {
  vision: {
    label: 'Our Vision',
    title: 'Contributing to Infrastructure Through Responsible Construction',
    statement:
      'To contribute meaningfully to regional infrastructure and civil development across Jharkhand and beyond by executing durable, well-planned construction works built on responsible engineering practices and long-term accountability.',
  },
  mission: {
    label: 'Our Mission',
    title: 'Professionalism, Planning, and Attention to Quality',
    statement:
      'To deliver civil, road, bridge, and concrete construction work with structured planning, disciplined execution, and consistent attention to workmanship and technical standards across every stage of a project.',
  },
}

// Four editorial approach blocks (no claimed certifications or guaranteed outcomes)
export const APPROACH_BLOCKS = [
  {
    number: '01',
    title: 'Planning & Preparation',
    description:
      'Every assignment begins with careful review of site conditions, technical drawings, material requirements, and scheduling so field teams mobilize with clarity before work commences.',
    icon: 'Compass',
  },
  {
    number: '02',
    title: 'Engineering & Execution',
    description:
      'From R.C.C. bridge structures and civil works to road and P.C.C. surface works, site execution is structured around practical civil engineering principles and disciplined supervision.',
    icon: 'HardHat',
  },
  {
    number: '03',
    title: 'Quality Focus',
    description:
      'Material selection, concrete batching, workmanship, and site inspections are monitored throughout construction to maintain consistency with project specifications.',
    icon: 'Layers',
  },
  {
    number: '04',
    title: 'Project Delivery',
    description:
      'Clear coordination between engineering, procurement, and site operations supports orderly progress tracking, documentation, and structured handover.',
    icon: 'CheckSquare',
  },
]

// Verified leadership only — structured as an array for future approved additions
export const LEADERSHIP_MEMBERS = [
  {
    id: 'santosh-prasad',
    name: COMPANY.director,
    role: 'Director',
    // Future approved fields (do not invent): image: null, bio: null
    image: null,
    bio: null,
  },
]
