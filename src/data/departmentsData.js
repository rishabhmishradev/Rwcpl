import introCivilEngineers from '../assets/images/stock/intro-civil-engineers.jpg'

/**
 * departmentsData.js — Centralized data & image references for /departments
 *
 * CONTENT POLICY:
 * - Do not invent official department names, heads, employee details, or org charts.
 * - Do not claim government affiliations or authorizations.
 * - Keep VERIFIED_DEPARTMENTS empty until official department information is
 *   supplied by the company.
 *
 * VERIFIED DEPARTMENT SCHEMA (for future population):
 * {
 *   id: string,
 *   number: string,
 *   name: string,
 *   overview: string,
 *   responsibilities: string[],
 *   images?: Array<{ src: string, alt: string }>,
 *   relatedServices?: Array<{ label: string, path: string }>,
 *   relatedProjects?: Array<{ label: string, path: string }>,
 * }
 */

export const DEPARTMENTS_HERO_IMAGE = {
  src: introCivilEngineers,
  alt: 'Civil engineers and site management team coordinating project delivery',
}

export const DEPARTMENTS_INTRO = {
  eyebrow: 'Organizational Capabilities',
  heading: 'Our Organizational Structure',
  paragraphs: [
    'Effective construction and infrastructure delivery depends on disciplined coordination across technical planning, resource scheduling, site execution, and quality oversight.',
    'Rather than operating in isolation, construction activities benefit from structured workflows that connect initial drawing review and site preparation with orderly on-ground execution and documentation.',
  ],
}

/**
 * Verified Official Departments
 * Intentionally empty until official department records are provided by
 * Right Way Commerce Private Limited.
 */
export const VERIFIED_DEPARTMENTS = []

export const DEPARTMENTS_EMPTY_STATE = {
  eyebrow: 'Department Directory',
  heading: 'Department information will be updated.',
  description:
    'Official department details, functional scopes, and supporting documentation for Right Way Commerce Private Limited will be published here once confirmed by the company.',
}

/**
 * Conceptual Work Principles (explicitly framed as operational work principles,
 * not verified official departments)
 */
export const WORK_PRINCIPLES = [
  {
    number: '01',
    title: 'Planning',
    description:
      'Reviewing drawings, site conditions, material requirements, and work sequencing before field activities commence.',
    icon: 'Compass',
  },
  {
    number: '02',
    title: 'Coordination',
    description:
      'Aligning engineering inputs, procurement schedules, and field supervision so work progresses without avoidable bottlenecks.',
    icon: 'GitMerge',
  },
  {
    number: '03',
    title: 'Execution',
    description:
      'Carrying out civil, road, bridge, and concrete works in an orderly manner aligned with project requirements.',
    icon: 'HardHat',
  },
  {
    number: '04',
    title: 'Quality Focus',
    description:
      'Monitoring material suitability, workmanship, and finishing details throughout every phase of construction.',
    icon: 'CheckSquare',
  },
]
