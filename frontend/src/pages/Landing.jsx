import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useTransform, useMotionTemplate } from 'framer-motion'

// ── Ambient orb ──────────────────────────────────────────────────────────────
function Orb({ size, style, dur = 8, delay = 0 }) {
  return (
    <motion.div
      className="absolute rounded-full pointer-events-none"
      style={{ width: size, height: size, filter: 'blur(72px)', ...style }}
      animate={{ scale: [1, 1.4, 1], opacity: [style.opacity * 0.55, style.opacity, style.opacity * 0.55] }}
      transition={{ duration: dur, repeat: Infinity, ease: 'easeInOut', delay }}
    />
  )
}

// ── Character data ───────────────────────────────────────────────────────────
const CHARACTERS = [
  { id: 'cirq',  name: 'CIRQ',  glow: '#c89050' },
  { id: 'lumi',  name: 'LUMI',  glow: '#52b788' },
  { id: 'nova',  name: 'NOVA',  glow: '#4ecdc4' },
  { id: 'smog',  name: 'SMOG',  glow: '#a05030' },
  { id: 'terra', name: 'TERRA', glow: '#c0874a' },
]

// ── 3D tilt card ─────────────────────────────────────────────────────────────
function CharacterCard({ char, index }) {
  const ref = useRef(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const rotX = useTransform(y, [-0.5, 0.5], [14, -14])
  const rotY = useTransform(x, [-0.5, 0.5], [-14, 14])
  const sheenX = useTransform(x, [-0.5, 0.5], [12, 88])
  const sheenY = useTransform(y, [-0.5, 0.5], [12, 88])
  const sheen = useMotionTemplate`radial-gradient(circle at ${sheenX}% ${sheenY}%, rgba(255,255,255,0.16) 0%, transparent 52%)`

  const move = (e) => {
    if (!ref.current) return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - r.left) / r.width - 0.5)
    y.set((e.clientY - r.top) / r.height - 0.5)
  }
  const reset = () => { x.set(0); y.set(0) }

  return (
    <motion.div
      initial={{ opacity: 0, y: 44 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.65, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: '900px' }}
    >
      <motion.div
        ref={ref}
        style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
        whileHover={{ scale: 1.07, z: 24 }}
        onMouseMove={move}
        onMouseLeave={reset}
        transition={{ type: 'spring', stiffness: 240, damping: 20 }}
        className="relative cursor-pointer select-none"
      >
        {/* Drop shadow / glow */}
        <motion.div
          className="absolute -inset-2 rounded-3xl blur-xl"
          style={{ background: char.glow, opacity: 0.0 }}
          whileHover={{ opacity: 0.28 }}
          transition={{ duration: 0.3 }}
        />
        {/* The character image IS the card — its design is baked in */}
        <div className="relative">
          <img
            src={`/characters/${char.id}.png`}
            alt={char.name}
            className="w-full h-auto block"
            draggable={false}
            style={{ borderRadius: '18px' }}
          />
          {/* Sheen overlay */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            style={{ background: sheen, borderRadius: '18px' }}
          />
        </div>
      </motion.div>
    </motion.div>
  )
}

// ── Feature pill ─────────────────────────────────────────────────────────────
function FeatureCard({ icon, title, body, delay }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="bg-white rounded-2xl p-6 shadow-card border hover:shadow-glow-green transition-shadow"
      style={{ borderColor: 'rgba(45,106,79,0.15)' }}
    >
      <div
        className="w-11 h-11 rounded-xl flex items-center justify-center text-xl mb-4 flex-shrink-0"
        style={{ background: 'rgba(45,106,79,0.1)' }}
      >
        {icon}
      </div>
      <h3 className="font-display text-base font-bold text-cocoa mb-1.5">{title}</h3>
      <p className="text-sm text-olive leading-relaxed">{body}</p>
    </motion.div>
  )
}

// ── Landing ───────────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="min-h-screen">

      {/* ── HERO ──────────────────────────────────────────────────────────── */}
      <section
        className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden"
        style={{ background: 'linear-gradient(140deg, #061306 0%, #0c2214 50%, #081a1a 100%)' }}
      >
        <Orb size={600} dur={10} delay={0}   style={{ background: '#1b4332', top: '-18%', left: '-12%', opacity: 0.22 }} />
        <Orb size={440} dur={12} delay={2}   style={{ background: '#40916c', bottom: '0%',  right: '-8%', opacity: 0.16 }} />
        <Orb size={320} dur={9}  delay={1.5} style={{ background: '#52b788', top: '35%',   right: '10%', opacity: 0.12 }} />
        <Orb size={220} dur={11} delay={3}   style={{ background: '#2d6a4f', top: '60%',   left: '5%',   opacity: 0.15 }} />

        {/* Grid texture */}
        <div
          className="absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage:
              'linear-gradient(rgba(255,255,255,.6) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.6) 1px,transparent 1px)',
            backgroundSize: '64px 64px',
          }}
        />

        <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
          {/* Pill badge */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-xs font-semibold uppercase tracking-widest mb-6"
            style={{ borderColor: 'rgba(64,145,108,0.5)', background: 'rgba(64,145,108,0.12)', color: '#74c69d' }}
          >
            <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: '#74c69d' }} />
            AI4LCA
          </motion.div>

          {/* Headline */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mb-6"
          >
            <p
              className="font-sans font-semibold uppercase tracking-[0.28em] text-white/40 mb-3"
              style={{ fontSize: 'clamp(0.65rem, 1.5vw, 0.85rem)' }}
            >
              AI Powered
            </p>
            <h1
              className="font-display font-bold leading-[1.0]"
              style={{ fontSize: 'clamp(2.8rem, 7vw, 5.8rem)' }}
            >
              <span style={{ color: '#52b788' }}>Sustainability</span>
              <br />
              <span className="text-white">Intelligence</span>
              <br />
              <span className="text-white">Engine</span>
            </h1>
          </motion.div>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.2 }}
            className="text-base md:text-lg max-w-2xl mx-auto leading-relaxed mb-10"
            style={{ color: 'rgba(255,255,255,0.48)' }}
          >
            Analyse your product's environmental DNA. Every material. Every lifecycle stage.
            Every impact — scored, graded, and ready to optimise.
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.32 }}
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <Link to="/analyze">
              <motion.button
                className="px-8 py-4 rounded-xl font-semibold text-white text-base shadow-lg"
                style={{ background: 'linear-gradient(135deg,#2d6a4f 0%,#1b4332 100%)' }}
                whileHover={{ scale: 1.04, boxShadow: '0 8px 36px rgba(45,106,79,0.6)' }}
                whileTap={{ scale: 0.97 }}
              >
                Analyse Your eBOM →
              </motion.button>
            </Link>
            <Link to="/material">
              <motion.button
                className="px-8 py-4 rounded-xl font-semibold text-base transition-colors"
                style={{
                  color: 'rgba(255,255,255,0.62)',
                  border: '1px solid rgba(255,255,255,0.18)',
                  background: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(8px)',
                }}
                whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.1)' }}
                whileTap={{ scale: 0.97 }}
              >
                Search Materials
              </motion.button>
            </Link>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="flex flex-wrap justify-center gap-10 mt-20"
          >
            {[['10,000+', 'LCA Processes'], ['5', 'Impact Dimensions'], ['4-Tier', 'Grade System']].map(
              ([v, l]) => (
                <div key={l} className="text-center">
                  <div className="font-display text-2xl font-bold" style={{ color: 'rgba(255,255,255,0.7)' }}>{v}</div>
                  <div className="text-[11px] uppercase tracking-widest mt-1" style={{ color: 'rgba(255,255,255,0.28)' }}>{l}</div>
                </div>
              ),
            )}
          </motion.div>
        </div>

        {/* Scroll cue */}
        <motion.div
          animate={{ y: [0, 9, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2"
          style={{ color: 'rgba(255,255,255,0.18)' }}
        >
          <svg width="24" height="38" viewBox="0 0 24 38" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="1" y="1" width="22" height="36" rx="11" />
            <circle cx="12" cy="10" r="3" fill="currentColor" stroke="none" />
          </svg>
        </motion.div>
      </section>

      {/* ── CHARACTERS ────────────────────────────────────────────────────── */}
      <section className="py-24 bg-[#f0f7f3]">
        <div className="max-w-screen-xl mx-auto px-4 md:px-8">
          <div className="text-center mb-14">
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-xs font-semibold uppercase tracking-widest mb-3"
              style={{ color: '#2d6a4f' }}
            >
              Meet the Characters
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55 }}
              className="font-display text-4xl md:text-5xl font-bold text-cocoa mb-4"
            >
              Every material tells a story
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-base text-olive max-w-lg mx-auto leading-relaxed"
            >
              From exemplary green design to critical environmental impact — our engine reveals
              the true character behind every component.
            </motion.p>
          </div>

          {/* Cards grid — images are self-contained card designs */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 md:gap-5 max-w-5xl mx-auto">
            {CHARACTERS.map((char, i) => (
              <CharacterCard key={char.id} char={char} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ──────────────────────────────────────────────────── */}
      <section className="py-20 bg-white">
        <div className="max-w-5xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="font-display text-3xl md:text-4xl font-bold text-cocoa mb-3"
            >
              How it works
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-sm text-olive max-w-md mx-auto"
            >
              Three steps from spreadsheet to sustainability intelligence.
            </motion.p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <FeatureCard icon="⬡" delay={0}
              title="Upload Your eBOM"
              body="Drop in your engineering bill of materials as a CSV. Column names are detected automatically." />
            <FeatureCard icon="↻" delay={0.1}
              title="LCA Matching"
              body="Each material is matched against 10,000+ lifecycle assessment processes using semantic similarity." />
            <FeatureCard icon="✦" delay={0.2}
              title="Eco-Design Insights"
              body="Get scored, graded, and actionable eco-design recommendations for every component in seconds." />
          </div>
        </div>
      </section>

      {/* ── GRADE SCALE ───────────────────────────────────────────────────── */}
      <section className="py-16 bg-[#eaf4ef]">
        <div className="max-w-2xl mx-auto px-4 text-center">
          <motion.h3
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-2xl font-bold text-cocoa mb-8"
          >
            Four-Tier Sustainability Grade Scale
          </motion.h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {[
              { g: 'A', label: 'Low Impact',      range: '≤ 30', bg: '#d4f0d8', color: '#1a6b2e' },
              { g: 'B', label: 'Medium Impact',   range: '31–60', bg: '#fef3cd', color: '#7a5c00' },
              { g: 'C', label: 'High Impact',     range: '61–80', bg: '#ffe0cc', color: '#883a00' },
              { g: 'D', label: 'Critical Impact', range: '> 80',  bg: '#ffd5d5', color: '#8b0000' },
            ].map((item, i) => (
              <motion.div
                key={item.g}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="rounded-xl p-4 text-center border"
                style={{ background: item.bg, borderColor: `${item.color}28` }}
              >
                <div className="font-display text-4xl font-bold mb-1" style={{ color: item.color }}>{item.g}</div>
                <div className="text-[11px] font-semibold mb-0.5" style={{ color: item.color }}>{item.label}</div>
                <div className="text-[10px] font-mono" style={{ color: `${item.color}70` }}>{item.range}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────────── */}
      <section
        className="py-28 relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg,#1b4332 0%,#2d6a4f 55%,#163a2b 100%)' }}
      >
        <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full blur-3xl" style={{ background: 'rgba(255,255,255,0.04)' }} />
        <div className="absolute -bottom-40 -left-40 w-96 h-96 rounded-full blur-3xl" style={{ background: 'rgba(255,255,255,0.04)' }} />
        <div
          className="absolute inset-0 opacity-[0.035]"
          style={{ backgroundImage: 'radial-gradient(circle,rgba(255,255,255,.7) 1px,transparent 1px)', backgroundSize: '30px 30px' }}
        />
        <div className="relative z-10 text-center px-6 max-w-3xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-4xl md:text-5xl font-bold text-white mb-5 leading-tight"
          >
            Ready to analyse your product?
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="text-base leading-relaxed mb-10"
            style={{ color: 'rgba(255,255,255,0.52)' }}
          >
            Upload your eBOM and get a complete environmental impact report — material by material,
            stage by stage.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <Link to="/analyze">
              <motion.button
                className="px-10 py-5 rounded-2xl font-bold text-lg shadow-xl"
                style={{ background: '#fff', color: '#1b4332' }}
                whileHover={{ scale: 1.05, boxShadow: '0 14px 44px rgba(255,255,255,0.28)' }}
                whileTap={{ scale: 0.97 }}
              >
                Start Your eBOM Analysis →
              </motion.button>
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  )
}
