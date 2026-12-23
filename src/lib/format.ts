export const LY_M = 9.4607e15
export function fmtDistance(m: number): { km: string; ly: string } {
  const km = m / 1000
  const ly = m / LY_M
  const fmtKm = km >= 1e6 ? (() => { const e = Math.floor(Math.log10(km)); const sup = String(e).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+d]).join(''); return (km / Math.pow(10, e)).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' × 10' + sup })() + ' km' : Math.round(km).toLocaleString('id-ID') + ' km'
  let fmtLy: string
  if (m < 1e11) fmtLy = (m / 2.998e8).toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' detik cahaya'
  else if (ly < 1e-2) fmtLy = (m / 1.496e11).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' AU'
  else if (ly < 1000) fmtLy = ly.toLocaleString('id-ID', { maximumFractionDigits: 2 }) + ' tahun cahaya'
  else if (ly < 1e6) fmtLy = Math.round(ly).toLocaleString('id-ID') + ' tahun cahaya'
  else if (ly < 1e9) fmtLy = (ly / 1e6).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' juta tahun cahaya'
  else fmtLy = (ly / 1e9).toLocaleString('id-ID', { maximumFractionDigits: 1 }) + ' miliar tahun cahaya'
  return { km: fmtKm, ly: fmtLy }
}
