// One public product identity; technical storage, legacy URLs and schema IDs are not brand labels.
export const BRAND_ZH = '窩居'
export const BRAND_EN = 'Cozy Room'
export const BRAND_BILINGUAL = BRAND_ZH + ' · ' + BRAND_EN
export const productName = lang => lang === 'en' ? BRAND_EN : BRAND_ZH
export const productTitle = lang => lang === 'en' ? BRAND_EN : BRAND_BILINGUAL
export function displayRelease(version) {
  const detail = /^(\d+\.\d+)-detail(\d+)(?:-r(\d+))?$/.exec(version)
  return detail ? 'V' + detail[1] + ' · Detail ' + detail[2] + (detail[3] ? '.'+detail[3] : '') : 'V' + version
}
