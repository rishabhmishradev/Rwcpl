/**
 * projectAssets.js — Eagerly bundled project photography index via Vite asset globbing.
 * Skips duplicate copy variants (e.g. "(copy 1)") and places preferred cover photos first.
 */

const rawImageModules = import.meta.glob('../assets/images/pro*/*.avif', {
  eager: true,
  import: 'default',
})

/**
 * Returns normalized cover image URL and ordered gallery array for a project folder.
 */
export function getProjectMedia(folderName, projectTitle, preferredCoverFilename = null) {
  const prefix = `../assets/images/${folderName}/`

  const matched = Object.entries(rawImageModules)
    .filter(([path]) => path.startsWith(prefix) && !path.includes('(copy ') && !path.includes('b25591_'))
    .sort(([a], [b]) => {
      if (preferredCoverFilename) {
        const aIsCover = a.endsWith(`/${preferredCoverFilename}`)
        const bIsCover = b.endsWith(`/${preferredCoverFilename}`)
        if (aIsCover && !bIsCover) return -1
        if (!aIsCover && bIsCover) return 1
      }
      return a.localeCompare(b)
    })

  const gallery = matched.map(([, src], idx) => ({
    src,
    alt: `${projectTitle} — Site View ${idx + 1}`,
  }))

  return {
    cover: gallery[0]?.src || null,
    gallery,
  }
}

const pro1 = getProjectMedia(
  'pro1',
  'Construction of R.C.C. Bridge over Chirubera River',
  '0974ba_9adacc24f5f8499994ddbf8a120762b8~mv2.avif'
)
const pro2 = getProjectMedia(
  'pro2',
  'Kalikaran Work at South Samaj Street',
  '0974ba_888b960c1f13486a873cccdc6d269a90~mv2.avif'
)
const pro3 = getProjectMedia(
  'pro3',
  'Construction of Rahe Prakhand Road',
  '0974ba_295147615fe346b092fdaf5b8ac6ed24~mv2.avif'
)
const pro4 = getProjectMedia(
  'pro4',
  'Construction of P.C.C. Road in Taladih',
  '0974ba_3ea694885fa94f8aaea03c4ea6ba22ae~mv2.avif'
)
const pro5 = getProjectMedia(
  'pro5',
  'Construction of P.C.C. Road in Jonha Village',
  '0974ba_3031e8ee47f5495799fc81a95fca3c2b~mv2.avif'
)
const pro6 = getProjectMedia(
  'pro6',
  'Improvement of Road Surface with Bituminous Work',
  '0974ba_1e03ca4ed74149f5a17a4702c840947b~mv2.avif'
)

export const PRO1_COVER = pro1.cover
export const PRO1_GALLERY = pro1.gallery
export const PRO2_COVER = pro2.cover
export const PRO2_GALLERY = pro2.gallery
export const PRO3_COVER = pro3.cover
export const PRO3_GALLERY = pro3.gallery
export const PRO4_COVER = pro4.cover
export const PRO4_GALLERY = pro4.gallery
export const PRO5_COVER = pro5.cover
export const PRO5_GALLERY = pro5.gallery
export const PRO6_COVER = pro6.cover
export const PRO6_GALLERY = pro6.gallery

export const PROJECT_MEDIA_BY_FOLDER = {
  pro1,
  pro2,
  pro3,
  pro4,
  pro5,
  pro6,
  pro7: getProjectMedia(
    'pro7',
    'Construction of Lift Irrigation Scheme at Village-Boreya',
    '0974ba_1a4d4cd3f3164e6588f6a9572e482917~mv2.avif'
  ),
  pro8: getProjectMedia(
    'pro8',
    'Construction of Lift Irrigation Schemes on Tajana River',
    '0974ba_c7a597a7fae5401ca99946407c9bd9ed~mv2.avif'
  ),
  pro9: getProjectMedia(
    'pro9',
    'Construction of Lift Irrigation Schemes on Inchadih River',
    '0974ba_3c55bcb1b5394ddb9384453015bdca8e~mv2.avif'
  ),
  pro10: getProjectMedia(
    'pro10',
    'Construction of Bituminous Road and Stone Masonry Drain',
    '0974ba_ac9fe4f98a714dc3941a445a9cc03de1~mv2.avif'
  ),
  pro11: getProjectMedia(
    'pro11',
    'Construction of Modern Bus Stand',
    '0974ba_c3efc47efcd14230b2ba7f2dae8d0a3e~mv2.avif'
  ),
  pro12: getProjectMedia(
    'pro12',
    'Construction of RCC Drain with Slab',
    '0974ba_f4b6264409cf4532906aa7211d7f3eee~mv2.avif'
  ),
  pro13: getProjectMedia(
    'pro13',
    'Maintenance of Rural Road Karamunda to Mararoma Ganjhutoli',
    '0974ba_8c1f930713a14d94ac90eccb08e36219~mv2.avif'
  ),
  pro14: getProjectMedia(
    'pro14',
    'Chopa Pakhal Nala Project',
    '0974ba_2deb81c38dd94b518c53b232c69a0c02~mv2.avif'
  ),
  pro15: getProjectMedia(
    'pro15',
    'Dulurdubuwa Nala Project',
    '0974ba_22a06c6bcef9469e8ea31beb96c1bf39~mv2.avif'
  ),
  pro16: getProjectMedia(
    'pro16',
    'Bulbul Nala Project',
    '0974ba_b56239637cc6442d813df50c9646ece6~mv2.avif'
  ),
  pro17: getProjectMedia(
    'pro17',
    'Construction of P.C.C. Road from Bahera Kali Road to Pindrahi',
    '0974ba_7e4d7e0ff60a40d08997d6f2cfdba613~mv2.avif'
  ),
}
