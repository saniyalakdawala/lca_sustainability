import { gradeColor } from '../../utils/formatters.js'

/* Props: grade ('A'|'B'|'C'|'D'), size ('sm'|'md'|'lg') */
export default function GradeBadge({ grade = 'A', size = 'md' }) {
  const c = gradeColor(grade)
  const cls = {
    sm:  'text-xs px-2 py-0.5 min-w-[26px]',
    md:  'text-sm px-2.5 py-1 min-w-[34px]',
    lg:  'text-xl px-4 py-1.5 min-w-[50px] font-bold',
  }[size] || 'text-sm px-2.5 py-1 min-w-[34px]'

  return (
    <span
      className={`inline-flex items-center justify-center rounded font-mono font-semibold ${cls}`}
      style={{ backgroundColor: c.bg, color: c.text, border: `1.5px solid ${c.border}` }}
    >
      {grade}
    </span>
  )
}
