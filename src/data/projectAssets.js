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
    .filter(([path]) => path.startsWith(prefix) && !path.includes('(copy '))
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
  '0974ba_58bfa5ed57ca4511b565356921a10703~mv2.avif'
)
const pro2 = getProjectMedia(
  'pro2',
  'Kalikaran Work at South Samaj Street',
  '0974ba_504c855915094430aa7e1c1a0f543fa5~mv2.avif'
)
const pro3 = getProjectMedia(
  'pro3',
  'Construction of Rahe Prakhand Road',
  '0974ba_295147615fe346b092fdaf5b8ac6ed24~mv2.avif'
)
const pro4 = getProjectMedia(
  'pro4',
  'Construction of P.C.C. Road in Taladih',
  '0974ba_800c252bf0fe43d097d120cbab46c3bb~mv2.avif'
)
const pro5 = getProjectMedia(
  'pro5',
  'Construction of P.C.C. Road in Jonha Village',
  '0974ba_2dfe952fffe34361a1a671e7ab2822ba~mv2.avif'
)
const pro6 = getProjectMedia(
  'pro6',
  'Improvement of Road Surface with Bituminous Work',
  '0974ba_570748921ab44741a1c0b481fdac0b98~mv2.avif'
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
    '0974ba_3ef053d366f044cdbbdd82f99b31e32e~mv2.avif'
  ),
  pro8: getProjectMedia(
    'pro8',
    'Construction of Lift Irrigation Schemes on Tajana River',
    '0974ba_1b2dadb04aab4ca2a598ee76f33638d7~mv2.avif'
  ),
  pro9: getProjectMedia(
    'pro9',
    'Construction of Lift Irrigation Schemes on Inchadih River',
    '0974ba_bc3d85c949a240539f0d408022b3fa18~mv2.avif'
  ),
  pro10: getProjectMedia(
    'pro10',
    'Construction of Lift Irrigation Scheme on Barsoti River',
    '0974ba_721b7c1732584a76920db8667e643410~mv2.avif'
  ),
  pro11: getProjectMedia(
    'pro11',
    'Construction of Bituminous Road and Stone Masonry Drain',
    '0974ba_8f47a647f1f54b7495e4c31bf27f0274~mv2.avif'
  ),
  pro12: getProjectMedia(
    'pro12',
    'Construction of Modern Bus Stand',
    '0974ba_3a3e5dbb07544aca881777436cfd0bbc~mv2.avif'
  ),
  pro13: getProjectMedia(
    'pro13',
    'Construction of RCC Drain with Slab',
    '0974ba_4cc35ab6d2914cdcb9c5d9dabca5464f~mv2.avif'
  ),
  pro14: getProjectMedia(
    'pro14',
    'Maintenance of Rural Road Karamunda to Mararoma Ganjhutoli',
    '0974ba_9293b146fe8f4e17ba1a27f94b91cba5~mv2.avif'
  ),
  pro15: getProjectMedia(
    'pro15',
    'Chopa Pakhal Nala Project',
    '0974ba_2529fd574fc04622bcffd7d408de51ac~mv2.avif'
  ),
  pro16: getProjectMedia(
    'pro16',
    'Dulurdubuwa Nala Project',
    '0974ba_1f23606457cf4d39a19460b6a030a3f6~mv2.avif'
  ),
  pro17: getProjectMedia(
    'pro17',
    'Bulbul Nala Project',
    '0974ba_b35fc5aca3584a4ba3466c040e5e6ad3~mv2.avif'
  ),
  pro18: getProjectMedia(
    'pro18',
    'Construction of P.C.C. Road from Bahera Kali Road to Pindrahi'
  ),
}
