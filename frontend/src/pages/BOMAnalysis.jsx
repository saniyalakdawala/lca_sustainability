import { useCallback, useEffect, useRef, useState, Component } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '../contexts/LanguageContext.jsx'
import { motion, AnimatePresence, useMotionValue, useTransform } from 'framer-motion'
import useBOMAnalysis from '../hooks/useBOMAnalysis.js'
import KPICard from '../components/ui/KPICard.jsx'
import GradeBadge from '../components/ui/GradeBadge.jsx'
import ScoreBar from '../components/ui/ScoreBar.jsx'
import SectionTitle from '../components/ui/SectionTitle.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import ErrorBox from '../components/ui/ErrorBox.jsx'
import RadarStrip from '../components/charts/RadarStrip.jsx'
import ImpactBarChart from '../components/charts/ImpactBarChart.jsx'
import GHGBarChart from '../components/charts/GHGBarChart.jsx'
import RadarChartComponent from '../components/charts/RadarChart.jsx'
import { fmtScore, fmtPct, fmtCO2, fmtNumber, gradeColor, confidenceColor } from '../utils/formatters.js'

// ─── Animation variants ──────────────────────────────────────────────────────

const slideUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: 'easeOut' },
  }),
}

const sectionReveal = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
}

// ─── Grade Advisor ────────────────────────────────────────────────────────────

const GRADE_GUIDE = {
  A: {
    id: 'lumi', name: 'LUMI', role: 'The Lifecycle Leaf',
    message: "Impressive! This product scores in the top sustainability tier. Low-carbon materials, strong circularity — this is what responsible design looks like.",
    bubbleBg: '#d4f0d8', borderColor: '#1a6b2e', textColor: '#1a6b2e', label: 'Grade A · Excellent',
  },
  B: {
    id: 'cirq', name: 'CIRQ', role: 'The Data Droid',
    message: "Analysis complete. Solid performance overall. Targeted improvements on the flagged hotspot components could push this into Grade A territory.",
    bubbleBg: '#fef3cd', borderColor: '#7a5c00', textColor: '#7a5c00', label: 'Grade B · Good',
  },
  C: {
    id: 'terra', name: 'TERRA', role: 'The Wise Owl',
    message: "Assessment complete. There are meaningful sustainability gaps here. Review the eco-design recommendations carefully — prioritise the high-impact substitutions.",
    bubbleBg: '#ffe0cc', borderColor: '#883a00', textColor: '#883a00', label: 'Grade C · Needs Work',
  },
  D: {
    id: 'smog', name: 'SMOG', role: 'The Pollution Ghost',
    message: "High emissions. Toxic materials. No circularity. This product needs a fundamental sustainability overhaul — start with the critical hotspots immediately.",
    bubbleBg: '#ffd5d5', borderColor: '#8b0000', textColor: '#8b0000', label: 'Grade D · Critical',
  },
}

function GradeAdvisor({ grade }) {
  const [gone, setGone] = useState(false)
  const guide = GRADE_GUIDE[grade]
  if (!guide || gone) return null

  return (
    <motion.div
      initial={{ opacity: 0, x: 90, y: 16 }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      exit={{ opacity: 0, x: 80, scale: 0.9 }}
      transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 1.0 }}
      className="fixed bottom-6 right-6 z-50 w-[230px] flex flex-col items-center select-none"
      style={{ filter: 'drop-shadow(0 16px 40px rgba(0,0,0,0.22))' }}
    >
      {/* Dismiss */}
      <button
        onClick={() => setGone(true)}
        className="absolute top-2 right-2 z-20 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors"
        style={{ background: `${guide.borderColor}22`, color: guide.textColor }}
      >
        ×
      </button>

      {/* Speech bubble */}
      <div
        className="w-full rounded-2xl px-4 pt-4 pb-4 relative"
        style={{
          background: guide.bubbleBg,
          border: `1.5px solid ${guide.borderColor}30`,
          boxShadow: `0 4px 20px ${guide.borderColor}18`,
        }}
      >
        <p className="text-[10px] font-bold uppercase tracking-widest mb-1.5 pr-6"
          style={{ color: guide.textColor }}>
          {guide.name} · {guide.role}
        </p>
        <p className="text-[11px] leading-relaxed italic" style={{ color: '#442D1C', opacity: 0.8 }}>
          "{guide.message}"
        </p>
        {/* Tail pointing down toward character */}
        <svg className="absolute -bottom-[13px] left-1/2 -translate-x-1/2" width="26" height="14" viewBox="0 0 26 14">
          <polygon points="0,0 26,0 13,14" fill={guide.bubbleBg} />
          <polyline points="0,0 13,14 26,0" fill="none"
            stroke={`${guide.borderColor}28`} strokeWidth="1.5" strokeLinejoin="round" />
        </svg>
      </div>

      {/* Character image */}
      <motion.div
        className="w-full mt-3"
        animate={{ y: [0, -5, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img
          src={`/characters/${guide.id}.png`}
          alt={guide.name}
          className="w-full h-auto"
          style={{ borderRadius: '16px', maxHeight: '190px', objectFit: 'contain' }}
          draggable={false}
        />
      </motion.div>

      {/* Grade label */}
      <div
        className="mt-2 px-3 py-1 rounded-full text-[10px] font-bold"
        style={{ background: guide.bubbleBg, color: guide.textColor, border: `1px solid ${guide.borderColor}25` }}
      >
        {guide.label}
      </div>
    </motion.div>
  )
}

// ─── Upload Zone ─────────────────────────────────────────────────────────────

function UploadZone({ onFile }) {
  const inputRef = useRef()
  const [dragOver, setDragOver] = useState(false)
  const { t } = useLanguage()

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault()
      setDragOver(false)
      const f = e.dataTransfer?.files?.[0]
      if (f) onFile(f)
    },
    [onFile]
  )

  return (
    <div className="space-y-5">
      <motion.div
        className="relative rounded-2xl border-2 border-dashed overflow-hidden cursor-pointer group transition-all duration-200"
        style={{
          borderColor: dragOver ? '#2d6a4f' : 'rgba(157,145,103,0.3)',
          background: dragOver ? 'rgba(45,106,79,0.04)' : 'rgba(255,255,255,0.7)',
        }}
        onDragOver={e => { e.preventDefault(); setDragOver(true) }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        whileHover={{ scale: 1.003 }}
        animate={{ borderColor: dragOver ? '#2d6a4f' : 'rgba(157,145,103,0.3)' }}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={e => e.target.files?.[0] && onFile(e.target.files[0])}
        />
        {/* Hover gradient tint */}
        <div className="absolute inset-0 bg-gradient-to-br from-forest/5 to-caramel/5 opacity-0 group-hover:opacity-100 transition-opacity" />

        <div className="relative flex flex-col items-center py-16 px-8 text-center">
          {/* Icon circle */}
          <motion.div
            className="w-20 h-20 rounded-full flex items-center justify-center mb-6 transition-colors"
            style={{ background: dragOver ? 'rgba(45,106,79,0.12)' : 'rgba(45,106,79,0.07)' }}
            animate={{ scale: dragOver ? 1.08 : 1 }}
          >
            <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none"
              stroke={dragOver ? '#2d6a4f' : '#9D9167'}
              strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"
            >
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="12" y1="18" x2="12" y2="12" />
              <polyline points="9 15 12 12 15 15" />
            </svg>
          </motion.div>

          <h2 className="font-display text-2xl font-bold text-cocoa mb-2">
            {dragOver ? t('bom.dropRelease') : t('bom.dropTitle')}
          </h2>
          <p className="text-sm text-olive mb-6">
            {dragOver ? t('bom.dropInstant') : t('bom.dropSubtitle')}
          </p>

          {/* CSV hint */}
          <div className="flex flex-wrap justify-center gap-2 text-[11px]">
            {['material_name', 'quantity_kg', 'lifecycle_stage'].map(col => (
              <span
                key={col}
                className="font-mono px-2.5 py-1 rounded-lg border"
                style={{ background: 'rgba(132,89,43,0.06)', color: '#84592B', borderColor: 'rgba(132,89,43,0.2)' }}
              >
                {col}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-olive/40 mt-3">{t('bom.columnHint')}</p>
        </div>
      </motion.div>

      {/* Process hints */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          { icon: '⬡', text: t('bom.hint1') },
          { icon: '↻', text: t('bom.hint2') },
          { icon: '✦', text: t('bom.hint3') },
        ].map(({ icon, text }) => (
          <div key={text}
            className="flex items-center gap-2.5 px-4 py-3 rounded-xl border border-olive/15 bg-white/60"
          >
            <span className="text-lg flex-shrink-0">{icon}</span>
            <span className="text-xs text-olive">{text}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── CSV Preview ─────────────────────────────────────────────────────────────

function CSVPreview({ csvPreview, file, onRun }) {
  const { t } = useLanguage()
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="font-semibold text-cocoa text-sm">{file?.name}</p>
            <p className="text-xs text-olive mt-0.5">
              {csvPreview.rows} rows · {csvPreview.cols} columns
            </p>

          </div>
          <span className="text-xs font-mono px-2 py-1 bg-batter/50 text-caramel rounded-[6px] border border-batter">
            CSV
          </span>
        </div>
        <div className="overflow-x-auto rounded-[8px] border border-olive/15">
          <table className="min-w-full text-xs">
            <thead>
              <tr className="bg-batter/40">
                {csvPreview.headers?.map(h => (
                  <th
                    key={h}
                    className="px-3 py-2.5 text-left font-semibold text-olive/80 whitespace-nowrap"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {csvPreview.sample?.map((row, i) => (
                <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-batter/15'}>
                  {csvPreview.headers?.map(h => (
                    <td
                      key={h}
                      className="px-3 py-2 text-cocoa/75 whitespace-nowrap font-mono"
                    >
                      {row[h] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {csvPreview.rows > 5 && (
          <p className="text-xs text-olive/40 mt-2 text-center">
            Showing first 5 of {csvPreview.rows} rows
          </p>
        )}
      </div>

      <motion.button
        onClick={onRun}
        className="w-full py-4 rounded-[8px] bg-caramel-dark text-white font-semibold text-base shadow-md flex items-center justify-center gap-2"
        whileHover={{ scale: 1.01, boxShadow: '0 6px 24px rgba(116,48,20,0.32)' }}
        whileTap={{ scale: 0.98 }}
      >
        {t('bom.runButton')}
      </motion.button>
    </motion.div>
  )
}

// ─── Loading Steps ────────────────────────────────────────────────────────────

function LoadingSteps({ steps, currentStep }) {
  const { t } = useLanguage()
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex flex-col items-center py-20 px-8"
    >
      <LoadingSpinner size="lg" />
      <p className="font-display text-xl font-semibold text-cocoa mt-6 mb-8">
        {t('bom.analysingTitle')}
      </p>
      <div className="w-full max-w-[360px] space-y-2.5">
        {steps.map((step, i) => {
          const done   = i < currentStep
          const active = i === currentStep
          return (
            <motion.div
              key={step}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: i <= currentStep ? 1 : 0.3, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className={`flex items-center gap-3 px-4 py-2.5 rounded-[8px] ${
                active ? 'bg-batter/60' : done ? 'bg-green-50' : ''
              }`}
            >
              {done ? (
                <span className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center text-white text-[10px] flex-shrink-0">
                  ✓
                </span>
              ) : active ? (
                <LoadingSpinner size="sm" />
              ) : (
                <span className="w-5 h-5 rounded-full border-2 border-olive/25 flex-shrink-0" />
              )}
              <span
                className={`text-sm font-medium ${
                  done ? 'text-green-700' : active ? 'text-cocoa' : 'text-olive/40'
                }`}
              >
                {step}
              </span>
            </motion.div>
          )
        })}
      </div>
    </motion.div>
  )
}

// ─── Accordion Section ────────────────────────────────────────────────────────

function AccordionSection({ title, open, onToggle, children }) {
  return (
    <div className="rounded-[12px] border border-olive/20 overflow-hidden shadow-card">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 bg-batter/25 hover:bg-batter/40 transition-colors text-left"
      >
        <span className="font-display text-base font-semibold text-cocoa">{title}</span>
        <motion.span
          className="text-olive text-sm"
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.22 }}
        >
          ▾
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: 'easeInOut' }}
            className="overflow-hidden"
          >
            <div className="p-5">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

// ─── Error Boundary ──────────────────────────────────────────────────────────

class DashboardErrorBoundary extends Component {
  state = { crashed: false, msg: '' }
  static getDerivedStateFromError(err) { return { crashed: true, msg: err.message } }
  render() {
    if (this.state.crashed) {
      return (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="font-display font-bold text-cocoa mb-1">Something went wrong displaying the results.</p>
          <p className="text-xs text-olive/70 font-mono">{this.state.msg}</p>
          <button
            className="mt-4 text-sm text-caramel underline"
            onClick={() => this.setState({ crashed: false, msg: '' })}
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ analysis, suggestions }) {
  const [openAccordions, setOpenAccordions] = useState({})
  const { t } = useLanguage()
  const toggle = key => setOpenAccordions(p => ({ ...p, [key]: !p[key] }))

  const header     = analysis.dashboard_header   || {}
  const radar      = analysis.radar_chart_data   || {}
  const components = analysis.component_analysis || []
  const summary    = analysis.product_summary    || {}
  const charts     = analysis.charts             || {}
  const narrative  = typeof analysis.groq_narrative === 'string' ? analysis.groq_narrative : null

  const totalGHG = header.total_carbon_footprint || 0

  // Chart data for Recharts
  const impactChartData = components.map(c => ({ name: c.component, value: c.impact_score || 0 }))
  const ghgChartData    = components.map(c => ({
    name: c.component,
    value: ((c.electricity_pct || 0) / 100) * totalGHG,
  }))

  const hotspots = components.filter(c => c.is_hotspot)

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(analysis, null, 2)], { type: 'application/json' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url
    a.download = 'sustainability_analysis.json'
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-8">

      {/* ── 1. KPI cards ──────────────────────────────────────────────────── */}
      <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              label: t('bom.kpiScore'),
              value: fmtScore(typeof header.sustainability_score === 'number' ? 100 - header.sustainability_score : null),
              unit: '/ 100',
              accent: (100 - (header.sustainability_score || 0)) >= 40 ? 'forest' : 'wine',
            },
            {
              label: t('bom.kpiGrade'),
              value: <GradeBadge grade={header.letter_grade} size="lg" />,
              accent: 'caramel',
            },
            {
              label: t('bom.kpiCarbon'),
              value: fmtCO2(header.total_carbon_footprint),
              accent: 'wine',
            },
            {
              label: t('bom.kpiHotspot'),
              value: header.dominant_hotspot || '—',
              accent: 'olive',
            },
          ].map((kpi, i) => (
            <motion.div key={kpi.label} custom={i} variants={slideUp} initial="hidden" animate="visible">
              <KPICard {...kpi} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* ── 2. Groq AI Assessment ─────────────────────────────────────────── */}
      {narrative && (
        <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <div className="bg-[#faf6ee] rounded-[12px] border-l-4 border-caramel p-5">
            <SectionTitle>{t('bom.aiAssessment')}</SectionTitle>
            <p className="text-sm text-cocoa/80 leading-relaxed italic mt-1">{narrative}</p>
          </div>
        </motion.section>
      )}

      {/* ── 3. Multi-dimensional radar strip ─────────────────────────────── */}
      {Object.keys(radar).length > 0 && (
        <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionTitle>{t('bom.multiDim')}</SectionTitle>
          <RadarStrip data={radar} />
        </motion.section>
      )}

      {/* ── 4. Bar charts + radar ─────────────────────────────────────────── */}
      <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
            <SectionTitle>{t('bom.componentImpact')}</SectionTitle>
            <ImpactBarChart data={impactChartData} />
          </div>
          <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
            <SectionTitle>{t('bom.ghgByComponent')}</SectionTitle>
            <GHGBarChart data={ghgChartData} />
          </div>
        </div>
      </motion.section>

      {Object.keys(radar).length > 0 && (
        <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
            <SectionTitle>{t('bom.impactRadar')}</SectionTitle>
            <RadarChartComponent data={radar} />
          </div>
        </motion.section>
      )}

      {/* ── 5. Component analysis table ──────────────────────────────────── */}
      <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        <SectionTitle subtitle={`${components.length} components · ${summary.total_items || components.length} items`}>
          {t('bom.componentAnalysis')}
        </SectionTitle>
        <div className="rounded-[12px] border border-olive/20 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="sticky top-0 z-10 bg-batter/80 backdrop-blur-sm">
                <tr>
                  {[t('bom.colComponent'), t('bom.colWeight'), t('bom.colMaterials'), t('bom.colGHG'), t('bom.colImpact'), t('bom.colGrade'), t('bom.colFlag')].map(h => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-[10px] font-semibold text-olive/80 uppercase tracking-wide whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {components.map((c, i) => (
                  <tr
                    key={c.component}
                    className={`border-t border-olive/10 transition-colors ${
                      c.is_hotspot
                        ? 'bg-rose-50/70'
                        : i % 2 === 0
                        ? 'bg-white'
                        : 'bg-batter/10'
                    }`}
                  >
                    <td className="px-4 py-3 font-medium text-cocoa whitespace-nowrap">{c.component}</td>
                    <td className="px-4 py-3 font-mono text-cocoa/65 whitespace-nowrap">
                      {fmtPct(c.weight_pct)}
                    </td>
                    <td
                      className="px-4 py-3 text-cocoa/75 max-w-[180px] truncate"
                      title={c.materials}
                    >
                      {c.materials}
                    </td>
                    <td className="px-4 py-3 font-mono text-cocoa/65 whitespace-nowrap">
                      {fmtPct(c.electricity_pct)}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <div className="w-14 bg-batter/50 rounded-full h-1.5 overflow-hidden flex-shrink-0">
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(100 - (c.impact_score || 0), 100)}%`,
                              background: (100 - (c.impact_score || 0)) >= 40 ? '#2d6a4f' : '#743014',
                            }}
                          />
                        </div>
                        <span className="font-mono text-xs text-cocoa">
                          {fmtScore(typeof c.impact_score === 'number' ? 100 - c.impact_score : null)}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <GradeBadge grade={c.grade} size="sm" />
                    </td>
                    <td className="px-4 py-3 text-center">
                      {c.is_hotspot && (
                        <span title={c.hotspot_reason} className="cursor-help">🔥</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </motion.section>

      {/* ── 6. Detailed LCA & Score Breakdown (collapsible) ──────────────── */}
      <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        <AccordionSection
          title={t('bom.detailedLCA')}
          open={openAccordions['lca']}
          onToggle={() => toggle('lca')}
        >
          <div className="space-y-4">
            {components.map(c => (
              <div
                key={c.component}
                className="bg-white rounded-[8px] border border-olive/20 p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold text-cocoa text-sm">{c.component}</span>
                  <GradeBadge grade={c.grade} size="sm" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
                  <ScoreBar label="Low Criticality"  value={100 - (c.score_breakdown?.criticality || 0)} color="#2d6a4f" />
                  <ScoreBar label="Low Toxicity"     value={100 - (c.score_breakdown?.toxicity    || 0)} color="#40916c" />
                  <ScoreBar label="Low GHG"          value={100 - (c.score_breakdown?.ghg         || 0)} color="#52b788" />
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] text-olive/70">
                  <span>Climate: <span className="font-mono text-cocoa">{fmtNumber(c.lca_impacts?.climate_change_kg_co2eq, 4)}</span></span>
                  <span>Toxicity: <span className="font-mono text-cocoa">{fmtNumber(c.lca_impacts?.human_toxicity, 4)}</span></span>
                  <span>Metal: <span className="font-mono text-cocoa">{fmtNumber(c.lca_impacts?.metal_depletion, 4)}</span></span>
                </div>
              </div>
            ))}
          </div>
        </AccordionSection>
      </motion.section>

      {/* ── 7. Hotspot Analysis ───────────────────────────────────────────── */}
      {hotspots.length > 0 && (
        <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionTitle subtitle={t('bom.hotspotSub')}>
            {t('bom.hotspotAnalysis')}
          </SectionTitle>
          <div className="space-y-4">
            {hotspots.map(c => (
              <div
                key={c.component}
                className="bg-rose-50/70 border border-rose-200/70 rounded-[12px] p-5"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>🔥</span>
                      <span className="font-semibold text-cocoa">{c.component}</span>
                      <GradeBadge grade={c.grade} size="sm" />
                    </div>
                    {c.hotspot_reason && (
                      <p className="text-xs text-rose-700/75 mt-1 leading-relaxed">
                        {c.hotspot_reason}
                      </p>
                    )}
                  </div>
                  <span className="font-mono text-sm text-cocoa flex-shrink-0">
                    {fmtScore(c.impact_score)} / 100
                  </span>
                </div>
                {c.eco_recommendations?.length > 0 && (
                  <ul className="space-y-1.5">
                    {c.eco_recommendations.map((r, i) => (
                      <li key={i} className="text-xs text-cocoa/75 leading-relaxed">{r}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </motion.section>
      )}

      {/* ── 8. Groq Eco-Design Suggestions ───────────────────────────────── */}
      {Array.isArray(suggestions?.suggestions) && suggestions.suggestions.length > 0 && (
        <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
          <SectionTitle>{t('bom.ecoDesign')}</SectionTitle>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {suggestions.suggestions.map((s, i) => {
              if (!s || typeof s !== 'object') return null
              const priority = typeof s.priority === 'string' ? s.priority : 'low'
              const pColor = { high: '#743014', medium: '#84592B', low: '#9D9167' }[priority] || '#9D9167'
              const pBg    = { high: '#fff0ee', medium: '#fdf8f0', low: '#f8f6f0' }[priority]  || '#f8f6f0'
              return (
                <div
                  key={i}
                  className="rounded-[12px] border border-olive/20 p-4"
                  style={{ backgroundColor: pBg }}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-semibold text-cocoa text-sm">
                      {typeof s.component === 'string' ? s.component : ''}
                    </span>
                    <span
                      className="text-[10px] px-2 py-0.5 rounded-full capitalize font-semibold"
                      style={{ color: pColor, backgroundColor: `${pColor}1a` }}
                    >
                      {priority}
                    </span>
                  </div>
                  <p className="text-sm text-cocoa/80 leading-relaxed">
                    {typeof s.suggestion === 'string' ? s.suggestion : ''}
                  </p>
                  {s.impact_reduction_est && typeof s.impact_reduction_est === 'string' && (
                    <p className="text-xs text-olive mt-2 font-medium">
                      ↓ {s.impact_reduction_est}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </motion.section>
      )}

      {/* ── 9. Material Data Quality (collapsible) ───────────────────────── */}
      <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        <AccordionSection
          title={t('bom.matchProvenance')}
          open={openAccordions['rag']}
          onToggle={() => toggle('rag')}
        >
          <div className="rounded-[8px] border border-olive/20 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full text-xs">
                <thead className="bg-batter/40">
                  <tr>
                    {['Component', 'Reference Process', 'Data Quality', 'Estimated'].map(h => (
                      <th
                        key={h}
                        className="px-3 py-2.5 text-left font-semibold text-olive/70 whitespace-nowrap"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {components.map((c, i) => (
                    <tr
                      key={c.component}
                      className={`border-t border-olive/10 ${i % 2 === 0 ? 'bg-white' : 'bg-batter/10'}`}
                    >
                      <td className="px-3 py-2.5 font-medium text-cocoa whitespace-nowrap">
                        {c.component}
                      </td>
                      <td
                        className="px-3 py-2.5 text-cocoa/65 max-w-[260px] truncate"
                        title={c.rag_match?.process}
                      >
                        {c.rag_match?.process || '—'}
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className="px-1.5 py-0.5 rounded capitalize font-semibold"
                          style={{
                            color: confidenceColor(c.rag_match?.confidence),
                            backgroundColor: `${confidenceColor(c.rag_match?.confidence)}1a`,
                          }}
                        >
                          {c.rag_match?.confidence || '—'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-center">
                        {c.rag_match?.is_synthetic ? (
                          <span className="text-amber-600">⚠ Yes</span>
                        ) : (
                          <span className="text-olive/40">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </AccordionSection>
      </motion.section>

      {/* ── 10. 2×2 Impact Matrix (collapsible, base64 PNG from backend) ─── */}
      <motion.section variants={sectionReveal} initial="hidden" whileInView="visible" viewport={{ once: true }}>
        <AccordionSection
          title={t('bom.impactMatrix')}
          open={openAccordions['matrix']}
          onToggle={() => toggle('matrix')}
        >
          {charts.component_impact_bar || charts.ghg_emissions_bar ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {charts.component_impact_bar && (
                <div>
                  <p className="text-xs text-olive mb-2 font-medium">Component Impact Scores</p>
                  <img
                    src={`data:image/png;base64,${charts.component_impact_bar}`}
                    alt="Component Impact Scores"
                    className="w-full rounded-[8px] border border-olive/15"
                  />
                </div>
              )}
              {charts.ghg_emissions_bar && (
                <div>
                  <p className="text-xs text-olive mb-2 font-medium">GHG Emissions by Component</p>
                  <img
                    src={`data:image/png;base64,${charts.ghg_emissions_bar}`}
                    alt="GHG Emissions"
                    className="w-full rounded-[8px] border border-olive/15"
                  />
                </div>
              )}
            </div>
          ) : (
            <p className="text-sm text-olive/60 italic">
              No backend chart images available — Recharts views shown above.
            </p>
          )}
        </AccordionSection>
      </motion.section>

      {/* ── Download JSON ─────────────────────────────────────────────────── */}
      <div className="flex justify-end pb-10">
        <motion.button
          onClick={downloadJSON}
          className="text-xs font-medium text-caramel border border-caramel/40 rounded-[8px] px-4 py-2 hover:bg-batter/40 transition-colors"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
        >
          {t('bom.downloadJSON')}
        </motion.button>
      </div>
    </div>
  )
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BOMAnalysis() {
  const {
    phase, file, csvPreview, analysis, suggestions,
    loadingStep, error,
    previewCSV, runAnalysis, reset, loadExternalAnalysis,
  } = useBOMAnalysis()
  const { t } = useLanguage()
  const location = useLocation()
  const steps = [t('bom.step1'), t('bom.step2'), t('bom.step3'), t('bom.step4')]

  // When navigated from ProductScanner with pre-analysed data, jump straight to results
  useEffect(() => {
    if (location.state?.analysis) {
      loadExternalAnalysis(location.state.analysis, location.state.suggestions)
    }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen px-4 py-8 lg:px-10 lg:py-10">
      <div className="max-w-5xl mx-auto">
        {/* Page header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-1 h-10 rounded-full flex-shrink-0"
              style={{ background: 'linear-gradient(to bottom, #2d6a4f, #84592B)' }}
            />
            <div>
              <h1 className="font-display text-2xl lg:text-3xl font-bold text-cocoa leading-tight">
                {t('bom.pageTitle')}
              </h1>
              <p className="text-sm text-olive mt-0.5">{t('bom.pageSubtitle')}</p>
            </div>
          </div>
        </motion.div>

        {/* State machine rendering */}
        {phase === 'idle' && <UploadZone onFile={previewCSV} />}

        {phase === 'preview' && (
          <CSVPreview csvPreview={csvPreview} file={file} onRun={runAnalysis} />
        )}

        {phase === 'loading' && (
          <LoadingSteps steps={steps} currentStep={loadingStep} />
        )}

        {phase === 'error' && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {/* Backend offline — friendly setup card */}
            {(error?.toLowerCase().includes('network') ||
              error?.toLowerCase().includes('econnrefused') ||
              error?.toLowerCase().includes('failed to fetch') ||
              error?.toLowerCase().includes('err_connection_refused')) ? (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">
                <div className="flex items-start gap-4">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-lg"
                    style={{ background: 'rgba(180,120,0,0.12)' }}
                  >
                    ⚙️
                  </div>
                  <div className="flex-1">
                    <h3 className="font-display font-bold text-cocoa mb-1">
                      {t('bom.engineOff')}
                    </h3>
                    <p className="text-sm text-olive mb-4 leading-relaxed">
                      {t('bom.engineMsg')}
                    </p>
                    <code className="block text-xs font-mono bg-cocoa text-batter/90 px-4 py-3 rounded-xl mb-3">
                      uvicorn main:app --reload --host 127.0.0.1 --port 8000
                    </code>
                    <p className="text-xs text-olive/60">
                      {t('bom.engineReady')}{' '}
                      <span className="font-mono">http://127.0.0.1:8000</span>
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <ErrorBox message={error} onRetry={reset} />
            )}
            <button
              onClick={reset}
              className="text-sm text-caramel underline hover:no-underline"
            >
              {t('bom.uploadDifferent')}
            </button>
          </motion.div>
        )}

        {phase === 'results' && analysis && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <div className="flex items-center justify-between mb-6">
              <p className="text-xs text-olive">
                {t('bom.complete')} · {analysis.product_summary?.total_items || 0} {t('bom.scored')}
              </p>
              <motion.button
                onClick={reset}
                className="text-xs text-caramel border border-caramel/35 px-3 py-1.5 rounded-[6px] hover:bg-batter/40 transition-colors"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.97 }}
              >
                {t('bom.newAnalysis')}
              </motion.button>
            </div>
            <DashboardErrorBoundary>
              <Dashboard analysis={analysis} suggestions={suggestions} />
            </DashboardErrorBoundary>
          </motion.div>
        )}
      </div>

      {/* Grade Advisor floating widget */}
      <AnimatePresence>
        {phase === 'results' && analysis && (
          <GradeAdvisor key="grade-advisor" grade={analysis.dashboard_header?.letter_grade} />
        )}
      </AnimatePresence>
    </div>
  )
}
