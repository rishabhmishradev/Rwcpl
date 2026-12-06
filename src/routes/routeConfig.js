// Centralized route configuration for Right Way Commerce Private Limited
export const ROUTES = {
  HOME: '/',
  ABOUT: '/about',
  SERVICES: '/services',
  SERVICE_DETAIL: '/services/:slug',
  PROJECTS: '/projects',
  PROJECT_DETAIL: '/projects/:slug',
  DEPARTMENTS: '/departments',
  INFRASTRUCTURE: '/infrastructure',
  EXPERIENCE: '/experience',
  LEGAL: '/legal',
  CERTIFICATES: '/certificates',
  GALLERY: '/gallery',
  NIRMAAN_GURUKUL: '/nirmaan-gurukul',
  CAREERS: '/careers',
  CONTACT: '/contact',
  QUOTE: '/get-a-quote',
  NOT_FOUND: '*',
}

// Nav structure
export const NAV_LINKS = [
  { label: 'Home', path: ROUTES.HOME },
  { label: 'About Us', path: ROUTES.ABOUT },
  { label: 'Services', path: ROUTES.SERVICES },
  { label: 'Projects', path: ROUTES.PROJECTS },
  { label: 'Departments', path: ROUTES.DEPARTMENTS },
  { label: 'Nirmaan Gurukul', path: ROUTES.NIRMAAN_GURUKUL },
  { label: 'Careers', path: ROUTES.CAREERS },
  {
    label: 'Company',
    path: null,
    dropdown: [
      { label: 'Infrastructure & Capabilities', path: ROUTES.INFRASTRUCTURE },
      { label: 'Our Experience', path: ROUTES.EXPERIENCE },
      { label: 'Legal & Registrations', path: ROUTES.LEGAL },
      { label: 'Certificates & Documents', path: ROUTES.CERTIFICATES },
    ],
  },
  { label: 'Contact', path: ROUTES.CONTACT },
]

// Footer nav sections
export const FOOTER_NAV = [
  {
    title: 'Company',
    links: [
      { label: 'About Us', path: ROUTES.ABOUT },
      { label: 'Our Services', path: ROUTES.SERVICES },
      { label: 'Our Projects', path: ROUTES.PROJECTS },
      { label: 'Our Departments', path: ROUTES.DEPARTMENTS },
    ],
  },
  {
    title: 'Corporate',
    links: [
      { label: 'Infrastructure & Capabilities', path: ROUTES.INFRASTRUCTURE },
      { label: 'Our Experience', path: ROUTES.EXPERIENCE },
      { label: 'Legal & Registrations', path: ROUTES.LEGAL },
      { label: 'Certificates & Documents', path: ROUTES.CERTIFICATES },
    ],
  },
  {
    title: 'Connect',
    links: [
      { label: 'Photo Gallery', path: ROUTES.GALLERY },
      { label: 'Nirmaan Gurukul', path: ROUTES.NIRMAAN_GURUKUL },
      { label: 'Careers', path: ROUTES.CAREERS },
      { label: 'Contact Us', path: ROUTES.CONTACT },
      { label: 'Get a Quote', path: ROUTES.QUOTE },
    ],
  },
]
