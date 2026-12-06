// Shared career categories, construction roles, and resume file constraints
// Used by both frontend dropdowns and backend allow-list validation.

export const CAREER_CATEGORIES = [
  {
    id: 'executive-management',
    name: 'Executive & Management',
    summary: 'Senior leadership, government liaison, multi-department reporting, and project delivery.',
    roles: [
      {
        id: 'managing-director',
        title: 'Managing Director',
        responsibility: 'Government liaison, new project acquisition, investment planning, and corporate strategy.',
      },
      {
        id: 'general-manager',
        title: 'General Manager',
        responsibility: 'Departmental reporting review, resource allocation, and overall company supervision.',
      },
      {
        id: 'project-manager',
        title: 'Project Manager (Road, Bridge & Building)',
        responsibility: 'End-to-end execution, scheduling, and delivery of highway, bridge, and building projects.',
      },
      {
        id: 'operations-manager',
        title: 'Operations Manager',
        responsibility: 'Site coordination, workforce deployment, plant utilization, and milestone tracking.',
      },
    ],
  },
  {
    id: 'tendering-finance-admin',
    name: 'Tendering, Finance & Administration',
    summary: 'Government tenders, billing, banking, GST/TDS accounts, procurement, and HR operations.',
    roles: [
      {
        id: 'tender-manager',
        title: 'Tender Manager',
        responsibility: 'Government tender tracking, technical/financial bid preparation, and e-tender submission.',
      },
      {
        id: 'tender-executive',
        title: 'Tender & Estimation Executive',
        responsibility: 'E-procurement portal management, rate analysis, BOQ costing, and vendor quotes.',
      },
      {
        id: 'finance-manager',
        title: 'Finance Manager',
        responsibility: 'Banking, vendor/subcontractor payments, GST, TDS compliance, and corporate accounting.',
      },
      {
        id: 'accountant',
        title: 'Accountant / Accounts Executive',
        responsibility: 'Tally entries, GST/TDS filings, RA bill accounting, and site imprest reconciliation.',
      },
      {
        id: 'procurement-officer',
        title: 'Procurement Officer',
        responsibility: 'Procurement of cement, TMT steel, aggregates, machinery, spares, and site consumables.',
      },
      {
        id: 'hr-executive',
        title: 'HR Executive',
        responsibility: 'Attendance tracking, payroll processing, PF/ESIC compliance, and office/site administration.',
      },
      {
        id: 'office-admin',
        title: 'Office Coordinator / Admin Executive',
        responsibility: 'Official documentation, department correspondence, and office coordination.',
      },
    ],
  },
  {
    id: 'civil-engineering-planning',
    name: 'Civil Engineering & Planning',
    summary: 'Field execution, estimation, BOQ measurement, QA/QC lab testing, drawings, and site safety.',
    roles: [
      {
        id: 'civil-engineer-road',
        title: 'Civil Engineer — Road & Highway',
        responsibility: 'Subgrade, GSB, WMM, bitumen/DBM/BC, and PCC road construction supervision.',
      },
      {
        id: 'civil-engineer-bridge',
        title: 'Civil Engineer — Bridge & RCC Structures',
        responsibility: 'Foundations, piers, abutments, deck slabs, culverts, and heavy RCC execution.',
      },
      {
        id: 'civil-engineer-building',
        title: 'Civil Engineer — Building & PCC Work',
        responsibility: 'Commercial/residential civil works, finishing, drainage, and PCC street works.',
      },
      {
        id: 'billing-qs-engineer',
        title: 'Billing & Quantity Survey (QS / BOQ) Engineer',
        responsibility: 'Estimation, BOQ preparation, MB measurement books, BBS, and client RA billing.',
      },
      {
        id: 'qa-qc-engineer',
        title: 'Quality Control (QA/QC) Engineer',
        responsibility: 'Soil, aggregate, bitumen, and concrete cube testing plus MORTH/IS compliance.',
      },
      {
        id: 'drawing-planning-engineer',
        title: 'Structural & AutoCAD Planning Engineer',
        responsibility: 'Working drawings, AutoCAD layouts, bar bending schedules, and construction modelling.',
      },
      {
        id: 'site-supervisor',
        title: 'Site Supervisor / Work Inspector',
        responsibility: 'Daily labour allocation, machinery deployment, progress logs, and site supervision.',
      },
      {
        id: 'land-surveyor',
        title: 'Land Surveyor (Total Station / Auto Level)',
        responsibility: 'Topographical survey, road/bridge alignment marking, and reduced level checks.',
      },
      {
        id: 'safety-officer',
        title: 'Safety Officer (HSE)',
        responsibility: 'Site safety audits, PPE enforcement, toolbox talks, and traffic diversion safety.',
      },
    ],
  },
  {
    id: 'skilled-trades',
    name: 'Skilled Trades & Site Technicians',
    summary: 'Hands-on site trades including plumbing, mechanical/pipe fitting, electrical, rebar, masonry, and formwork.',
    roles: [
      {
        id: 'plumber',
        title: 'Plumber & Pipe Fitter',
        responsibility: 'Water supply lines, drainage piping, sanitary installations, and GI/HDPE/PVC joints.',
      },
      {
        id: 'fitter',
        title: 'Fitter (Mechanical & Structural)',
        responsibility: 'Steel structure fitting, shuttering alignment, machinery assembly, and pipe fitting.',
      },
      {
        id: 'electrician',
        title: 'Electrician (Site & Industrial)',
        responsibility: 'Temporary site power panels, three-phase wiring, floodlighting, and DG connections.',
      },
      {
        id: 'bar-bender',
        title: 'Bar Bender & Steel Fixer (Sariya Mistry)',
        responsibility: 'TMT rebar cutting, bending, and reinforcement cage binding as per drawings.',
      },
      {
        id: 'mason',
        title: 'Mason (Raj Mistry)',
        responsibility: 'Brick masonry, plastering, stone pitching, kerb laying, and concrete finishing.',
      },
      {
        id: 'carpenter-shuttering',
        title: 'Carpenter & Shuttering Fabricator',
        responsibility: 'Bridge/slab centering, steel & ply formwork, staging, and shuttering erection.',
      },
      {
        id: 'welder',
        title: 'Welder & Gas Cutter',
        responsibility: 'Arc/gas welding for reinforcement, girders, shuttering plates, and equipment repair.',
      },
      {
        id: 'painter-road-marking',
        title: 'Painter & Road Marking Technician',
        responsibility: 'Structural/building painting, waterproofing coats, and thermoplastic road marking.',
      },
    ],
  },
  {
    id: 'machinery-plant-logistics',
    name: 'Plant, Machinery & Logistics',
    summary: 'Heavy earthmoving operators, road paving crew, drivers, batching plant staff, mechanics, and storekeeping.',
    roles: [
      {
        id: 'excavator-jcb-operator',
        title: 'Excavator / JCB / Poclain Operator',
        responsibility: 'Earth excavation, trench cutting, embankment loading, and site grading.',
      },
      {
        id: 'grader-roller-paver-operator',
        title: 'Grader / Roller / Paver Operator',
        responsibility: 'Roadbed grading, vibratory compaction, WMM spreading, and asphalt paving.',
      },
      {
        id: 'crane-hydra-operator',
        title: 'Crane / Hydra Operator',
        responsibility: 'Heavy steel lifting, culvert/girder handling, and safe rigging operations.',
      },
      {
        id: 'tipper-tm-driver',
        title: 'Tipper / Dumper / Transit Mixer Driver',
        responsibility: 'Safe hauling of aggregates, soil, bitumen, and RMC concrete (valid HMV license).',
      },
      {
        id: 'plant-operator',
        title: 'Batching Plant / Hot Mix Plant Operator',
        responsibility: 'Concrete batching or asphalt plant mix production, calibration, and upkeep.',
      },
      {
        id: 'machinery-mechanic',
        title: 'Heavy Machinery & DG Mechanic',
        responsibility: 'Maintenance and breakdown repair of earthmovers, rollers, pumps, and DG sets.',
      },
      {
        id: 'storekeeper',
        title: 'Storekeeper & Material Controller',
        responsibility: 'Site store management, cement/steel inward registers, weighbridge slips, and issue logs.',
      },
    ],
  },
  {
    id: 'general-trainee',
    name: 'General Workforce & Trainees',
    summary: 'Entry-level site support workers, fresh civil engineering trainees, and general applications.',
    roles: [
      {
        id: 'site-helper',
        title: 'Site Helper / General Construction Worker',
        responsibility: 'Material shifting, curing, housekeeping, and direct support to site trades.',
      },
      {
        id: 'civil-intern-trainee',
        title: 'Civil Engineering Intern / Fresher Trainee',
        responsibility: 'B.Tech / Diploma civil fresher assisting site engineers with daily measurements.',
      },
      {
        id: 'other-role',
        title: 'Other Role (Specify in Notes)',
        responsibility: 'Any specialized construction, technical, or office role not listed above.',
      },
    ],
  },
]

export const EXPERIENCE_LEVELS = [
  'Fresher (0–1 Year)',
  '1–3 Years',
  '3–5 Years',
  '5–10 Years',
  '10+ Years',
]

export const MAX_RESUME_BYTES = 2.5 * 1024 * 1024 // 2.5 MB
export const MAX_RESUME_LABEL = '2.5 MB'
export const RESUME_ACCEPT_ATTR = '.pdf,.doc,.docx,.jpg,.jpeg,.png'
export const RESUME_ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png']

export function findCareerCategoryAndRole(categoryInput, roleInput) {
  const catQuery = String(categoryInput || '').trim().toLowerCase()
  const roleQuery = String(roleInput || '').trim().toLowerCase()
  if (!catQuery || !roleQuery) return null

  const category = CAREER_CATEGORIES.find(
    (c) => c.id.toLowerCase() === catQuery || c.name.toLowerCase() === catQuery
  )
  if (!category) return null

  const role = category.roles.find(
    (r) => r.id.toLowerCase() === roleQuery || r.title.toLowerCase() === roleQuery
  )
  if (!role) return null

  return { category, role }
}
