import directorPhoto from '../assets/dir/image.png'
import {
  PRO1_COVER,
  PRO2_COVER,
  PRO3_COVER,
  PRO4_COVER,
  PRO5_COVER,
  PRO6_COVER,
} from './projectAssets.js'

// Company information — Right Way Commerce Private Limited
// NOTE: Only use verified information. Do not add unconfirmed stats or awards.

export const COMPANY = {
  name: 'Right Way Commerce Private Limited',
  legalName: 'RIGHT WAY COMMERCE PRIVATE LIMITED',
  shortName: 'RWCPL',
  companyType: 'Private Limited Company',
  incorporationDate: '19 May 2010',
  incorporatedYear: 2010,
  director: 'Santosh Prasad',
  directorImage: directorPhoto,
  tagline: 'Building Infrastructure. Creating Possibilities.',
  location: 'Ground Floor, Swami Purnanand Colony, Kamre, Ratu, Ranchi, Jharkhand 835222, India',
  fullAddress: 'Ground Floor, Swami Purnanand Colony, Kamre, Ratu, Ranchi, Jharkhand 835222, India',
  industry: 'Construction & Infrastructure',
  email: 'rightwaycommerce@gmail.com',
  phone: '+91 7543835070',
  phones: [
    { number: '+91 7543835070', href: 'tel:+917543835070' },
    { number: '+91 7488122233', href: 'tel:+917488122233' },
    { number: '+91 7677510865', href: 'tel:+917677510865' },
  ],
  address: {
    line1: 'Ground Floor, Swami Purnanand Colony, Kamre, Ratu',
    city: 'Ranchi',
    state: 'Jharkhand',
    pin: '835222',
    country: 'India',
  },
  social: {
    linkedin: '',
    twitter: '',
    facebook: '',
    instagram: '',
  },
}

// Services — verified service categories offered by RWCPL
export const SERVICES_DATA = [
  {
    id: 'civil-construction',
    slug: 'civil-construction',
    title: 'Civil Construction',
    shortDesc: 'Residential, commercial, and industrial civil construction projects delivered to specification.',
    description: 'Comprehensive civil construction services covering structural work, foundations, superstructure, and finishing for residential, commercial, and industrial projects.',
    icon: 'Building2',
  },
  {
    id: 'road-construction',
    slug: 'road-construction',
    title: 'Road Construction',
    shortDesc: 'Rural and urban road construction, including bituminous and concrete surfaces.',
    description: 'Construction of rural and urban roads, including sub-base preparation, bituminous surfacing, and concrete paving across Jharkhand and surrounding regions.',
    icon: 'Route',
  },
  {
    id: 'bridge-construction',
    slug: 'bridge-construction',
    title: 'Bridge Construction',
    shortDesc: 'RCC bridge construction over rivers and waterways for rural connectivity.',
    description: 'Design and construction of reinforced concrete bridges spanning rivers and waterways, improving rural connectivity and infrastructure access.',
    icon: 'Landmark',
  },
  {
    id: 'pcc-work',
    slug: 'pcc-work',
    title: 'PCC Work',
    shortDesc: 'Plain cement concrete road and surface works for rural and urban applications.',
    description: 'Plain cement concrete (PCC) works including road surfacing, street concretisation, and concrete pavement works.',
    icon: 'Layers',
  },
  {
    id: 'construction-management',
    slug: 'construction-management',
    title: 'Construction Management',
    shortDesc: 'Planning, coordination, and construction management activities.',
    description: 'Construction management covering work planning, site coordination, supervision, and progress tracking.',
    icon: 'ClipboardList',
  },
  {
    id: 'architectural-planning',
    slug: 'architectural-planning',
    title: 'Architectural Planning',
    shortDesc: 'Architectural modelling and planning support for construction projects.',
    description: 'Architectural modelling and layout planning supporting pre-construction preparation and civil execution.',
    icon: 'Compass',
  },
]

// Projects — verified historical project references from company material
// IMPORTANT: Photographs and full descriptions to be added in final phase.
export const PROJECTS_DATA = [
  {
    id: 'rcc-bridge-chirubera',
    slug: 'rcc-bridge-chirubera',
    title: 'Construction of R.C.C. Bridge over Chirubera River',
    location: 'Simarbera & Chirubera, Village-Bali, Panchayat-Bali, Block-Churchu, District-Hazaribagh',
    client: 'R.D.D (R.W.A) Works Division Hazaribagh',
    category: 'Bridge Construction',
    period: '2017–2018',
    status: 'Completed',
    shortDesc:
      'Construction of R.C.C. Bridge over Chirubera River between Simarbera & Chirubera (Village-Bali, Panchayat-Bali, Block-Churchu, District-Hazaribagh).',
    description:
      'Name of Work: Construction of R.C.C. Bridge over Chirubera River between Simarbera & Chirubera (Village-Bali, Panchayat-Bali, Block-Churchu, District-Hazaribagh). Department: R.D.D (R.W.A) Works Division Hazaribagh (2017–2018).',
    image: PRO1_COVER,
    featured: true,
  },
  {
    id: 'kalikaran-south-samaj-street',
    slug: 'kalikaran-south-samaj-street',
    title: 'Kalikaran Work at South Samaj Street',
    location: 'South Samaj Street, Ranchi (1800 feet)',
    client: 'Zila Parishad Ranchi',
    category: 'PCC Works',
    period: '2017–2018',
    status: 'Completed',
    shortDesc:
      'Kalikaran Work at South Samaj Street (1800 feet), Ranchi, Jharkhand.',
    description:
      'Name of Work: Kalikaran Work at South Samaj Street 1800 feet. Department: Zila Parishad Ranchi (2017–2018).',
    image: PRO2_COVER,
    featured: true,
  },
  {
    id: 'pcc-kolama-kala-road',
    slug: 'pcc-kolama-kala-road',
    title: 'Construction of Rahe Prakhand Road',
    location: 'Kolama Kala Road to Simartand, Rahe Prakhand, Ranchi, Jharkhand',
    client: 'N.R.E.P-1 Ranchi',
    category: 'PCC Works',
    period: '2018–2019',
    status: 'Completed',
    shortDesc:
      'Construction of Rahe prakhand in Kolama Kala Road to Simartand P.C.C. Work.',
    description:
      'Name of Work: Construction of Rahe prakhand in Kolama Kala Road to Simartand P.C.C. Work. Department: N.R.E.P-1 Ranchi (2018–2019).',
    image: PRO3_COVER,
    featured: true,
  },
  {
    id: 'pcc-road-taladih-tamar',
    slug: 'pcc-road-taladih-tamar',
    title: 'Construction of P.C.C. Road in Taladih',
    location: 'Budheshwar Munda House to Niche Tola, Taladih (Mankidih), Tamar Block, Ranchi',
    client: 'Zila Parishad Ranchi',
    category: 'PCC Works',
    period: '2018–2019',
    status: 'Completed',
    shortDesc:
      'Construction of P.C.C. Road from Budheshwar Munda House to Niche Tola in Taladih (Mankidih) under Tamar Block Ranchi.',
    description:
      'Name of Work: Construction of P.C.C. Road from Budheshwar Munda House to Niche Tola in Taladih (Mankidih) under Tamar Block Ranchi. Department: Zila Parishad Ranchi (2018–2019).',
    image: PRO4_COVER,
    featured: false,
  },
  {
    id: 'pcc-road-jonha-village',
    slug: 'pcc-road-jonha-village',
    title: 'Construction of P.C.C. Road in Jonha Village',
    location: 'Jonha Village, Kumartoli, Ranchi, Jharkhand',
    client: 'Zila Parishad Ranchi',
    category: 'PCC Works',
    period: '2018–2019',
    status: 'Completed',
    shortDesc:
      'Construction of P.C.C. Road in Jonha village Kumartoli.',
    description:
      'Name of Work: Construction of P.C.C. Road in Jonha village Kumartoli. Department: Zila Parishad Ranchi (2018–2019).',
    image: PRO5_COVER,
    featured: false,
  },
  {
    id: 'bituminous-road-piska-more-rmc',
    slug: 'bituminous-road-piska-more-rmc',
    title: 'Improvement of Road Surface with Bituminous Work',
    location: 'Daltonganj Main Road to Tel Mill Gali, SBI Staff Bank Colony, Piska More, Ranchi',
    client: 'Ranchi Nagar Nigam Ranchi',
    category: 'Road Construction',
    period: '2018–2019',
    status: 'Completed',
    shortDesc:
      'Improvement of road surface with bituminous work from Daltonganj Main road to (Tel Mill Gali) SBI Staff bank colony, Piska more under RMC.',
    description:
      'Name of Work: Improvement of road surface with bituminous work from Daltonganj Main road to (Tel Mill Gali) SBI Staff bank colony, Piska more under RMC. Department: Ranchi Nagar Nigam Ranchi (2018–2019).',
    image: PRO6_COVER,
    featured: false,
  },
]

// Departments — populated once official company department details are confirmed
export const DEPARTMENTS_DATA = []
