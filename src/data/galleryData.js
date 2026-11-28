import { PRO1_COVER } from './projectAssets.js'
import { PORTFOLIO_PROJECTS } from './projectsData.js'

/**
 * galleryData.js — Centralized Photo Gallery data & image schema for /gallery
 */

export const GALLERY_HERO_IMAGE = {
  src: PRO1_COVER,
  alt: 'Infrastructure engineering and construction photography',
}

export const GALLERY_CATEGORIES = [
  'All Photos',
  'Bridge Construction',
  'Road Construction',
  'Civil Construction',
  'PCC Work',
  'Site Operations',
]

export const GALLERY_INTRO = {
  eyebrow: 'Visual Archive',
  heading: 'Site & Project Photography',
  paragraphs: [
    'This visual archive presents original site photographs from civil, road, bridge, irrigation, drainage, and plain cement concrete (P.C.C.) works undertaken by Right Way Commerce Private Limited.',
    'Click any photograph to view it in full-screen mode or navigate to the corresponding project record.',
  ],
}

export const VERIFIED_GALLERY_PHOTOS = PORTFOLIO_PROJECTS.flatMap((project) =>
  (project.gallery || []).map((photo, index) => ({
    id: `${project.id}-photo-${index + 1}`,
    title: `${project.title} — View ${index + 1}`,
    category: project.category,
    location: project.location,
    period: project.period || null,
    caption: project.description || project.shortDescription,
    src: photo.src,
    alt: photo.alt,
    projectSlug: project.slug,
  }))
)

export const GALLERY_EMPTY_STATE = {
  eyebrow: 'Gallery Status',
  heading: 'Our photo gallery is being updated.',
  description:
    'Original photographs from project sites and infrastructure works are currently being compiled and will be published here once confirmed by the company.',
}
