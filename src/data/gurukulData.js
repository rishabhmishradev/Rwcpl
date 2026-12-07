import { PRO1_COVER, PROJECT_MEDIA_BY_FOLDER } from './projectAssets.js'
import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'

/**
 * gurukulData.js — Centralized English-only content for NIRMAAN GURUKUL.
 * Keeps the dedicated /nirmaan-gurukul experience independent of parent-company UI branding,
 * while retaining GURUKUL_HOME_CONTENT for the corporate homepage overview section.
 */

export const GURUKUL_IMAGES = {
  hero: {
    src: PROJECT_MEDIA_BY_FOLDER.pro13.cover,
    alt: 'Completed rural bituminous road infrastructure works',
  },
  homeFeature: {
    src: introCivilEngineers,
    alt: 'Civil engineers reviewing tender plans and infrastructure project drawings',
  },
  challenges: {
    src: PROJECT_MEDIA_BY_FOLDER.pro14.cover,
    alt: 'Completed reinforced concrete bridge infrastructure project site',
  },
}

export const GURUKUL_HOME_CONTENT = {
  eyebrow: 'Educational Initiative',
  heading: 'NIRMAAN GURUKUL',
  subheading: 'A New Beginning in Government Contracting Education',
  questions: [
    'Do you want to start your own government contracting business?',
    "Are you interested in applying for government tenders but don't know where to begin?",
    'Do you want to understand how government construction projects involving roads, bridges, and buildings are awarded and executed?',
  ],
  bodyParagraph:
    'Getting the work done is only one part of government contracting. Handling media pressure, pressure from political representatives, and administrative and office-related challenges can be equally demanding.',
  closingLines: [
    "Don't worry. We are here to help you understand these challenges.",
    'Introducing NIRMAAN GURUKUL.',
  ],
  ctaLabel: 'Explore NIRMAAN GURUKUL',
}

export const GURUKUL_HERO = {
  eyebrow: 'NIRMAAN GURUKUL',
  tagline: 'A New Beginning in Government Contracting Education',
  headline: 'Understand Government Contracting. Learn How It Works.',
  description:
    'An educational initiative designed to help aspiring contractors understand government tenders, infrastructure projects, project execution, and the practical challenges of government contracting.',
  primaryCta: 'Book Your First Session',
  secondaryCta: 'Explore Learning Areas',
}

export const GURUKUL_INTRO_SECTION = {
  eyebrow: 'Introduction',
  heading: 'Why NIRMAAN GURUKUL Exists',
  questions: [
    'Do you want to start your own government contracting business?',
    "Are you interested in applying for government tenders but don't know where to begin?",
    'Do you want to understand how government construction projects involving roads, bridges, and buildings are awarded and executed?',
  ],
  paragraphs: [
    'NIRMAAN GURUKUL is an educational initiative created to help aspiring contractors build structured clarity on government contracting processes and public infrastructure execution.',
    'Getting work executed on site is only one part of contracting. Understanding tender norms alongside administrative coordination, public visibility, and external expectations is equally essential.',
  ],
}

export const GURUKUL_CHALLENGES_SECTION = {
  eyebrow: 'Practical Context',
  heading: 'Challenges in Government Contracting',
  description:
    'Entering public infrastructure contracting involves formal documentation requirements alongside everyday field and external pressures.',
  items: [
    {
      number: '01',
      title: 'Understanding government tender procedures',
      description:
        'Navigating tender notices, eligibility criteria, documentation structure, and submission processes followed by public departments.',
    },
    {
      number: '02',
      title: 'Learning how government construction projects are awarded',
      description:
        'Understanding the stages through which bids are evaluated, processed, and formally awarded prior to site commencement.',
    },
    {
      number: '03',
      title: 'Understanding road, bridge, and building project execution',
      description:
        'Gaining perspective on how civil works across roads, bridges, and buildings move from work orders to on-site implementation.',
    },
    {
      number: '04',
      title: 'Handling media-related pressure',
      description:
        'Developing composure and awareness around public scrutiny and media visibility at public infrastructure work sites.',
    },
    {
      number: '05',
      title: 'Understanding pressure from political representatives',
      description:
        'Recognizing local stakeholder dynamics while staying anchored to departmental specifications and formal procedure.',
    },
    {
      number: '06',
      title: 'Managing administrative and office-related responsibilities',
      description:
        'Keeping pace with measurement records, departmental correspondence, paperwork tracking, and routine site administration.',
    },
  ],
}

export const GURUKUL_LEARNING_SECTION = {
  eyebrow: 'What You Will Learn',
  heading: 'Focused Learning Areas',
  description:
    'Six foundational areas designed to help aspiring contractors understand how public civil contracting operates in practice.',
  cards: [
    {
      number: '01',
      title: 'Government Contracting Basics',
      description:
        'Foundational orientation on entering government contracting, contractor responsibilities, departmental structure, and readiness.',
      icon: 'Building2',
    },
    {
      number: '02',
      title: 'Understanding Government Tenders',
      description:
        'How public tenders are framed, what standard tender documents cover, and how to approach formal submissions cleanly.',
      icon: 'FileText',
    },
    {
      number: '03',
      title: 'Road, Bridge and Building Projects',
      description:
        'Core distinctions across public road surfacing, concrete bridges, and civil building projects executed for government bodies.',
      icon: 'Landmark',
    },
    {
      number: '04',
      title: 'Construction Project Execution',
      description:
        'Practical perspective on site mobilization, work sequencing, material planning, and coordination during construction.',
      icon: 'HardHat',
    },
    {
      number: '05',
      title: 'Practical Challenges in Contracting',
      description:
        'Understanding office paperwork, departmental coordination, site records, and common day-to-day bottlenecks in public works.',
      icon: 'ClipboardList',
    },
    {
      number: '06',
      title: 'Managing Professional and External Pressure',
      description:
        'Balanced orientation on navigating media attention, political expectations, and workplace accountability professionally.',
      icon: 'ShieldCheck',
    },
  ],
}

export const GURUKUL_INTRO_SESSION = {
  eyebrow: 'Introductory Session',
  heading: 'Start Your Learning Journey for Just ₹99',
  description:
    'Take your first step towards understanding government contracting with an introductory learning session.',
  price: '₹99 / Introductory Session',
  ctaLabel: 'Book Your Session Now',
  disclosure: 'Complete courses and additional learning programmes are charged separately.',
  clarification:
    'The ₹99 fee covers one introductory session only and does not represent a full course or programme.',
}

export const GURUKUL_FAQS = [
  {
    question: 'What is NIRMAAN GURUKUL?',
    answer:
      'NIRMAAN GURUKUL is an educational initiative focused on helping aspiring contractors understand government tenders, construction project award procedures, site execution across roads, bridges, and buildings, and the practical challenges of contracting.',
  },
  {
    question: 'What does the ₹99 introductory session include?',
    answer:
      'The ₹99 fee is strictly for one introductory learning session to help you understand how government contracting works. Complete courses and additional learning programmes are charged separately.',
  },
  {
    question: 'Does attending NIRMAAN GURUKUL guarantee tenders or contracts?',
    answer:
      'No. NIRMAAN GURUKUL is purely an educational initiative designed to explain processes, procedures, and practical contracting realities. It does not guarantee government contracts, tender allotments, or financial outcomes.',
  },
  {
    question: 'How does session booking work?',
    answer:
      'Submit your details in the booking enquiry form above. Because online payment checkout is not processed on this page, submitting the form prepares your session enquiry so our coordination desk can contact you with available session timings and confirmation steps.',
  },
]
