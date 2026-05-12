import { motion } from 'framer-motion'

/* Props: label (string), value (0–100), color (hex), showValue (bool) */
export default function ScoreBar({ label, value = 0, color = '#84592B', showValue = true }) {
  const clamped = Math.min(Math.max(value, 0), 100)
  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1">
        <span className="text-xs text-olive font-medium">{label}</span>
        {showValue && (
          <span className="text-xs font-mono text-cocoa">{clamped.toFixed(1)}</span>
        )}
      </div>
      <div className="w-full bg-batter/50 rounded-full h-1.5 overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.75, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
