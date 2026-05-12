import { motion } from 'framer-motion'

/* Props: size ('sm'|'md'|'lg') */
export default function LoadingSpinner({ size = 'md' }) {
  const dim = { sm: 16, md: 24, lg: 40 }[size] || 24
  return (
    <motion.div
      className="rounded-full border-2 border-batter border-t-caramel flex-shrink-0"
      style={{ width: dim, height: dim }}
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 0.75, ease: 'linear' }}
    />
  )
}
