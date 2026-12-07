import { PROJECTS_DATA as VERIFIED_REFERENCE_PROJECTS } from './company.js'
import { PRO1_COVER, PROJECT_MEDIA_BY_FOLDER } from './projectAssets.js'

/**
 * projectsData.js — Centralized Project Portfolio data and helpers
 *
 * Add verified projects directly to PORTFOLIO_PROJECTS below when supplied.
 * Both /projects and /projects/:slug read automatically from this file.
 */

export const PROJECTS_HERO_IMAGE = {
  src: PROJECT_MEDIA_BY_FOLDER.pro15.cover,
  alt: 'Completed R.C.C. Bridge and bituminous approach road infrastructure works by RWCPL',
}

export const PROJECT_CATEGORIES = [
  'All Projects',
  'Bridge Construction',
  'Road Construction',
  'Civil Construction',
  'PCC Work',
  'Other',
]

export const PROJECT_STATUS_FILTERS = ['All', 'Completed', 'Ongoing']

export const PORTFOLIO_INTRO = {
  eyebrow: 'Portfolio Overview',
  heading: 'Our Work. Our Experience.',
  paragraphs: [
    'Right Way Commerce Private Limited is engaged in civil, road, bridge, irrigation, drainage, and plain cement concrete (P.C.C.) construction works across Jharkhand. Every assignment reflects our focus on structured planning, site coordination, and dependable execution.',
    'This portfolio presents verified project records, locations, departments served, and original site photography.',
  ],
}

export const PORTFOLIO_EMPTY_STATE = {
  heading: 'Our project portfolio is being updated.',
  description:
    'Verified project descriptions, technical records, and original site photographs are currently being compiled and will be published here once provided.',
}

function buildPortfolioEntry({
  id,
  slug,
  title,
  category,
  status = 'Completed',
  location,
  department = null,
  period = null,
  nameOfWork,
  overview,
  mediaKey,
}) {
  const media = PROJECT_MEDIA_BY_FOLDER[mediaKey] || { cover: null, gallery: [] }
  const descriptionParts = [`Name of Work: ${nameOfWork}.`]
  if (department) {
    descriptionParts.push(`Department: ${department}${period ? ` (${period})` : ''}.`)
  } else if (period) {
    descriptionParts.push(`Period: ${period}.`)
  }

  return {
    id,
    slug: slug || id,
    title,
    category,
    status,
    location,
    department,
    period,
    shortDescription: nameOfWork,
    overview: overview || nameOfWork,
    description: descriptionParts.join(' '),
    coverImage: media.cover ? { src: media.cover, alt: title } : null,
    gallery: media.gallery,
    isPublished: true,
  }
}

export const PORTFOLIO_PROJECTS = [
  buildPortfolioEntry({
    id: 'rcc-bridge-chirubera',
    title: 'Construction of R.C.C. Bridge over Chirubera River',
    category: 'Bridge Construction',
    location:
      'Simarbera & Chirubera (Village-Bali, Panchayat-Bali, Block-Churchu, District-Hazaribagh)',
    department: 'R.D.D (R.W.A) Works Division Hazaribagh',
    period: '2017–2018',
    nameOfWork:
      'Construction of R.C.C. Bridge over Chirubera River between Simarbera & Chirubera (Village-Bali, Panchayat-Bali, Block-Churchu, District-Hazaribagh)',
    overview:
      'Construction of R.C.C. Bridge over Chirubera River between Simarbera & Chirubera, situated at Village-Bali, Panchayat-Bali, Block-Churchu, District-Hazaribagh, Jharkhand.',
    mediaKey: 'pro1',
  }),
  buildPortfolioEntry({
    id: 'kalikaran-south-samaj-street',
    title: 'Kalikaran Work at South Samaj Street',
    category: 'PCC Work',
    location: 'South Samaj Street, Ranchi (1800 feet)',
    department: 'Zila Parishad Ranchi',
    period: '2017–2018',
    nameOfWork: 'Kalikaran Work at South Samaj Street 1800 feet',
    overview:
      'Kalikaran Work at South Samaj Street spanning 1800 feet in Ranchi, Jharkhand, executed under Zila Parishad Ranchi.',
    mediaKey: 'pro2',
  }),
  buildPortfolioEntry({
    id: 'pcc-kolama-kala-road',
    title: 'Construction of Rahe Prakhand Road',
    category: 'PCC Work',
    location: 'Kolama Kala Road to Simartand, Rahe Prakhand, Ranchi, Jharkhand',
    department: 'N.R.E.P-1 Ranchi',
    period: '2018–2019',
    nameOfWork: 'Construction of Rahe prakhand in Kolama Kala Road to Simartand P.C.C. Work',
    overview:
      'Plain cement concrete (P.C.C.) road construction from Kolama Kala Road to Simartand in Rahe Prakhand, Ranchi, Jharkhand, executed under N.R.E.P-1 Ranchi.',
    mediaKey: 'pro3',
  }),
  buildPortfolioEntry({
    id: 'pcc-road-taladih-tamar',
    title: 'Construction of P.C.C. Road in Taladih',
    category: 'PCC Work',
    location:
      'Budheshwar Munda House to Niche Tola, Taladih (Mankidih), Tamar Block, Ranchi',
    department: 'Zila Parishad Ranchi',
    period: '2018–2019',
    nameOfWork:
      'Construction of P.C.C. Road from Budheshwar Munda House to Niche Tola in Taladih (Mankidih) under Tamar Block Ranchi',
    overview:
      'Plain cement concrete (P.C.C.) road construction from Budheshwar Munda House to Niche Tola in Taladih (Mankidih) under Tamar Block, Ranchi, executed for Zila Parishad Ranchi.',
    mediaKey: 'pro4',
  }),
  buildPortfolioEntry({
    id: 'pcc-road-jonha-village',
    title: 'Construction of P.C.C. Road in Jonha Village',
    category: 'PCC Work',
    location: 'Jonha Village, Kumartoli, Ranchi, Jharkhand',
    department: 'Zila Parishad Ranchi',
    period: '2018–2019',
    nameOfWork: 'Construction of P.C.C. Road in Jonha village Kumartoli',
    overview:
      'Plain cement concrete (P.C.C.) road construction in Jonha village Kumartoli, Ranchi, Jharkhand, executed under Zila Parishad Ranchi.',
    mediaKey: 'pro5',
  }),
  buildPortfolioEntry({
    id: 'bituminous-road-piska-more-rmc',
    title: 'Improvement of Road Surface with Bituminous Work',
    category: 'Road Construction',
    location:
      'Daltonganj Main Road to (Tel Mill Gali) SBI Staff Bank Colony, Piska More, Ranchi',
    department: 'Ranchi Nagar Nigam Ranchi',
    period: '2018–2019',
    nameOfWork:
      'Improvement of road surface with bituminous work from Daltonganj Main road to (Tel Mill Gali) SBI Staff bank colony, Piska more under RMC',
    overview:
      'Road surface improvement and bituminous paving work from Daltonganj Main Road to (Tel Mill Gali) SBI Staff Bank Colony, Piska More under Ranchi Municipal Corporation (RMC), executed for Ranchi Nagar Nigam Ranchi.',
    mediaKey: 'pro6',
  }),
  buildPortfolioEntry({
    id: 'lift-irrigation-boreya-potpoto',
    title: 'Construction of Lift Irrigation Scheme at Village-Boreya',
    category: 'Civil Construction',
    location: 'Village-Boreya, Potpoto River, Jharkhand',
    department: 'JHALCO',
    period: '2018–2019',
    nameOfWork: 'Construction Of Lift Irrigation Scheme at Village-Boreya Potpoto River',
    overview:
      'Lift irrigation infrastructure work at Village-Boreya on Potpoto River, executed for JHALCO.',
    mediaKey: 'pro7',
  }),
  buildPortfolioEntry({
    id: 'lift-irrigation-tajana-syko-khunti',
    title: 'Construction of Lift Irrigation Schemes on Tajana River',
    category: 'Civil Construction',
    location: 'Village-Syko, Block-Khunti, Distt.-Khunti',
    department: 'JHALCO',
    period: '2018–2019',
    nameOfWork:
      'Construction of Lift Irrigation Schemes on Tajana River at Village-Syko, Block-Khunti, Distt.-Khunti',
    overview:
      'Lift irrigation scheme construction on Tajana River at Village-Syko, Block-Khunti, District-Khunti, executed for JHALCO.',
    mediaKey: 'pro8',
  }),
  buildPortfolioEntry({
    id: 'lift-irrigation-inchadih-tamar',
    title: 'Construction of Lift Irrigation Schemes on Inchadih River',
    category: 'Civil Construction',
    location: 'Village-Inchadih-I, Block-Tamar, Distt.-Ranchi',
    department: 'JHALCO',
    period: '2018–2019',
    nameOfWork:
      'Construction of Lift Irrigation Schemes on Inchadih River at Village-Inchadih-I, Block-Tamar, Distt.-Ranchi',
    overview:
      'Lift irrigation scheme construction on Inchadih River at Village-Inchadih-I, Block-Tamar, District-Ranchi, executed for JHALCO.',
    mediaKey: 'pro9',
  }),
  buildPortfolioEntry({
    id: 'lift-irrigation-barsoti-gaypahati',
    title: 'Construction of Lift Irrigation Scheme on Barsoti River',
    category: 'Civil Construction',
    location: 'Gaypahati, Block-Barkatha, District-Hazaribagh',
    department: 'JHALCO',
    period: '2018–2019',
    nameOfWork:
      'Construction Of Lift Irrigation Scheme On Barsoti River At-Gaypahati, Block-Barkatha, Hazaribagh',
    overview:
      'Lift irrigation scheme construction on Barsoti River at Gaypahati, Block-Barkatha, Hazaribagh, executed for JHALCO.',
    mediaKey: 'pro8',
  }),
  buildPortfolioEntry({
    id: 'bituminous-road-drain-shivaji-chowk-khunti',
    title: 'Construction of Bituminous Road and Stone Masonry Drain',
    category: 'Road Construction',
    location:
      'Shivaji Chowk to Main Road (Sharma Medical), Ward No-10 & 14, Khunti',
    department: 'Nagar Panchayat Khunti',
    period: '2018–2019',
    nameOfWork:
      'Construction of 520m Bituminous (Kalikaran) Road And Stone Masonry Drain with Cover Slab From Shivaji Chowk To Main Road (Sharma Medical) At Ward No-10 & 14',
    overview:
      'Construction of 520m bituminous (Kalikaran) road and stone masonry drain with cover slab from Shivaji Chowk to Main Road (Sharma Medical) at Ward No-10 & 14 under Nagar Panchayat Khunti.',
    mediaKey: 'pro10',
  }),
  buildPortfolioEntry({
    id: 'modern-bus-stand-namkom-khunti',
    title: 'Construction of Modern Bus Stand',
    category: 'Civil Construction',
    location: 'Main Road Namkom, Ward No-02, Nagar Panchayat Khunti',
    department: 'Nagar Panchayat Khunti',
    nameOfWork:
      'Construction of modern Bus Stand at main Road Namkom ward no 02 Under Nagar Panchayat Khunti',
    overview:
      'Civil construction of modern Bus Stand infrastructure at Main Road Namkom, Ward No-02, executed under Nagar Panchayat Khunti.',
    mediaKey: 'pro11',
  }),
  buildPortfolioEntry({
    id: 'rcc-drain-slab-ward11-khunti',
    title: 'Construction of RCC Drain with Slab',
    category: 'Civil Construction',
    location:
      'Ward No-11, House of Halan Tuti to Boundary of Nagar Panchayat Khunti',
    department: 'Nagar Panchayat Khunti',
    period: '2020–2021',
    nameOfWork:
      'Construction Of RCC Drain with slab at ward no 11 from the house of halan tuti to the Boundary of Nagar Panchayat Khunti Under Nagar Panchayat Khunti (2020-2021)',
    overview:
      'Reinforced cement concrete (RCC) drain with cover slab construction at Ward No-11 from the house of Halan Tuti to the boundary of Nagar Panchayat Khunti.',
    mediaKey: 'pro12',
  }),
  buildPortfolioEntry({
    id: 'rural-road-karamunda-mararoma-pmgsy',
    title: 'Maintenance of Rural Road Karamunda to Mararoma Ganjhutoli',
    category: 'Road Construction',
    location:
      'Karamunda to Mararoma Ganjhutoli (L-2.83 K.M.), Package No. JH-IXV-II-SIM-02',
    department: 'PMGSY',
    period: '2021–2022',
    nameOfWork:
      'Remaining Work of Construction And Maintenance of rural road Karamunda to mararoma Ganjhutoli (L-2.83 K.M.) Package no JH-IXV-II-SIM-02 PMGSY (2021-2022)',
    overview:
      'Remaining construction and maintenance of 2.83 K.M. rural road from Karamunda to Mararoma Ganjhutoli under PMGSY Package No. JH-IXV-II-SIM-02.',
    mediaKey: 'pro13',
  }),
  buildPortfolioEntry({
    id: 'chopa-pakhal-nala-pesrar-lohardaga',
    title: 'Chopa Pakhal Nala Project',
    category: 'Civil Construction',
    location: 'Chainpur to Kerar, Block Pesrar, District-Lohardaga',
    nameOfWork: 'Chopa Pakhal Nala in Chainpur to Kerar Block Pesrar Dist Lohardaga',
    overview:
      'Civil infrastructure work on Chopa Pakhal Nala between Chainpur and Kerar in Block Pesrar, District Lohardaga.',
    mediaKey: 'pro14',
  }),
  buildPortfolioEntry({
    id: 'dulurdubuwa-nala-pesrar-lohardaga',
    title: 'Dulurdubuwa Nala Project',
    category: 'Civil Construction',
    location: 'Kerar to Bulbul, Block Pesrar, District-Lohardaga',
    nameOfWork: 'Dulurdubuwa Nala in Kerar to Bulbul, Block Pesrar Dist Lohardaga',
    overview:
      'Civil infrastructure work on Dulurdubuwa Nala between Kerar and Bulbul in Block Pesrar, District Lohardaga.',
    mediaKey: 'pro15',
  }),
  buildPortfolioEntry({
    id: 'bulbul-nala-pesrar-lohardaga',
    title: 'Bulbul Nala Project',
    category: 'Civil Construction',
    location: 'Kerar to Bulbul, Block Pesrar, District-Lohardaga',
    nameOfWork: 'Bulbul Nala in Kerar to Bulbul, Block Pesrar Dist Lohardaga',
    overview:
      'Civil infrastructure work on Bulbul Nala between Kerar and Bulbul in Block Pesrar, District Lohardaga.',
    mediaKey: 'pro16',
  }),
  buildPortfolioEntry({
    id: 'pcc-road-bahera-kali-pindrahi-dmft',
    title: 'Construction of P.C.C. Road from Bahera Kali Road to Pindrahi',
    category: 'PCC Work',
    location:
      'Bahera Kali Road to Pindrahi (H/O Binod Uraon), Vill-Bargaon, G.P. Bargaon, Block Tandwa (Length-900M)',
    department: 'D.M.F.T.',
    nameOfWork:
      'Construction of P.C.C. Road from Bahera Kali Road to Pindrahi (H/O Binod Uraon) in Vill-Bargaon G.P Bargaon Block Tandwa (Length-900M) Under D.M.F.T.',
    overview:
      'Plain cement concrete (P.C.C.) road construction (900m) from Bahera Kali Road to Pindrahi in Village-Bargaon, G.P. Bargaon, Block Tandwa under D.M.F.T.',
    mediaKey: 'pro17',
  }),
]

function formatDateRange(startDate, completionDate) {
  const fmt = (val) => {
    if (!val) return null
    const dt = new Date(val)
    if (Number.isNaN(dt.getTime())) return null
    return dt.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })
  }
  const s = fmt(startDate)
  const c = fmt(completionDate)
  if (s && c) return `${s} – ${c}`
  if (c) return `Completed ${c}`
  if (s) return `Started ${s}`
  return null
}

export function normalizeProject(raw) {
  if (!raw) return null

  const rawCover = raw.coverImage || raw.image
  let coverImage = null
  if (typeof rawCover === 'string' && rawCover) {
    coverImage = { src: rawCover, alt: raw.title }
  } else if (rawCover && (rawCover.url || rawCover.src)) {
    coverImage = {
      src: rawCover.url || rawCover.src,
      alt: rawCover.alt || raw.title,
    }
  }

  const rawGallery = Array.isArray(raw.galleryImages)
    ? raw.galleryImages
    : Array.isArray(raw.gallery)
      ? raw.gallery
      : []

  const gallery = rawGallery
    .slice()
    .sort((a, b) => (a?.order ?? 0) - (b?.order ?? 0))
    .map((item, idx) => {
      if (typeof item === 'string') {
        return { src: item, alt: `${raw.title} — Photograph ${idx + 1}`, caption: '' }
      }
      const src = item?.url || item?.src
      if (!src) return null
      return {
        src,
        alt: item.alt || item.filename || `${raw.title} — Photograph ${idx + 1}`,
        caption: item.caption || '',
      }
    })
    .filter(Boolean)

  const period =
    raw.period || formatDateRange(raw.startDate, raw.completionDate) || null

  const sortTimestamp =
    (raw.completionDate && new Date(raw.completionDate).getTime()) ||
    (raw.startDate && new Date(raw.startDate).getTime()) ||
    0

  return {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    category: raw.category || 'Other',
    status: raw.status || null,
    location: raw.location || null,
    department: raw.department || raw.client || null,
    period,
    shortDescription: raw.shortDescription || raw.shortDesc || raw.description || null,
    overview: raw.overview || raw.description || raw.shortDescription || raw.shortDesc || null,
    description: raw.description || null,
    coverImage,
    gallery,
    isPublished: raw.isPublished !== false,
    sortTimestamp,
  }
}

export function getNormalizedPortfolio() {
  return PORTFOLIO_PROJECTS.map(normalizeProject)
    .filter((p) => p && p.isPublished)
    .sort((a, b) => b.sortTimestamp - a.sortTimestamp)
}

export function getProjectBySlug(slug) {
  const fromPortfolio = getNormalizedPortfolio().find((p) => p.slug === slug)
  if (fromPortfolio) return fromPortfolio

  const fromVerifiedRefs = VERIFIED_REFERENCE_PROJECTS.find((p) => p.slug === slug)
  if (fromVerifiedRefs) return normalizeProject(fromVerifiedRefs)

  return null
}

export function getRelatedProjects(currentProject, limit = 3) {
  if (!currentProject) return []
  const portfolio = getNormalizedPortfolio().filter(
    (p) => p.slug !== currentProject.slug
  )
  if (portfolio.length === 0) return []

  const sameCategory = portfolio.filter(
    (p) => p.category === currentProject.category
  )
  const others = portfolio.filter((p) => p.category !== currentProject.category)
  return [...sameCategory, ...others].slice(0, limit)
}
