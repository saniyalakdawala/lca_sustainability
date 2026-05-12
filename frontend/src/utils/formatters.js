export const fmtNumber = (n, decimals = 2) =>
  typeof n === 'number' && isFinite(n) ? n.toFixed(decimals) : '—'

export const fmtScore = (n) =>
  typeof n === 'number' && isFinite(n) ? n.toFixed(1) : '—'

export const fmtPct = (n) =>
  typeof n === 'number' && isFinite(n) ? `${n.toFixed(1)}%` : '—'

export const fmtCO2 = (n) => {
  if (typeof n !== 'number' || !isFinite(n)) return '—'
  return n >= 1000
    ? `${(n / 1000).toFixed(2)} t CO2eq`
    : `${n.toFixed(2)} kg CO2eq`
}

/* Grade → color tokens */
export const gradeColor = (grade) =>
  ({
    A: { bg: '#d4f0d8', text: '#1a6b2e', border: '#4caf6e' },
    B: { bg: '#fef3cd', text: '#7a5c00', border: '#e6b800' },
    C: { bg: '#ffe0cc', text: '#883a00', border: '#e86500' },
    D: { bg: '#ffd5d5', text: '#8b0000', border: '#cc3333' },
  }[grade] || { bg: '#f0ede8', text: '#9D9167', border: '#9D9167' })

/* Confidence level → color */
export const confidenceColor = (confidence) =>
  ({ high: '#1a6b2e', medium: '#7a5c00', low: '#8b0000' }[confidence] || '#9D9167')
