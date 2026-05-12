import { useRef } from 'react'
import { motion, useMotionValue, useTransform } from 'framer-motion'

const TOP_COLORS = {
  forest:  '#2d6a4f',
  caramel: '#84592B',
  wine:    '#743014',
  olive:   '#9D9167',
}

export default function KPICard({ label, value, unit, accent = 'forest' }) {
  const topColor = TOP_COLORS[accent] || TOP_COLORS.forest
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotateX = useTransform(y, [-0.5, 0.5], [8, -8])
  const rotateY = useTransform(x, [-0.5, 0.5], [-8, 8])

  const move = (e) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => { x.set(0); y.set(0) }

  return (
    <div style={{ perspective: '600px' }}>
      <motion.div
        ref={ref}
        className="bg-white rounded-[14px] shadow-card border border-olive/10 p-5 flex flex-col gap-2 cursor-default"
        style={{
          borderTop: `3px solid ${topColor}`,
          rotateX,
          rotateY,
          transformStyle: 'preserve-3d',
        }}
        whileHover={{
          scale: 1.02,
          boxShadow: `0 14px 36px ${topColor}22, 0 4px 12px rgba(0,0,0,0.07)`,
        }}
        onMouseMove={move}
        onMouseLeave={reset}
        transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      >
        {/* Subtle top-color glow strip */}
        <div
          className="absolute top-0 left-4 right-4 h-px rounded-full opacity-30"
          style={{ background: topColor }}
        />
        <span className="text-[10px] font-semibold text-olive uppercase tracking-widest">{label}</span>
        <div className="flex items-baseline gap-1.5" style={{ transform: 'translateZ(12px)' }}>
          <span className="font-mono text-2xl font-bold text-cocoa leading-none">{value ?? '—'}</span>
          {unit && <span className="text-xs text-olive/70 font-medium">{unit}</span>}
        </div>
      </motion.div>
    </div>
  )
}
