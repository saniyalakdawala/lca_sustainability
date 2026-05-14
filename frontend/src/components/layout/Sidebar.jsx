import { motion, AnimatePresence } from 'framer-motion'
import useBackendHealth from '../../hooks/useBackendHealth.js'
import ScoreBar from '../ui/ScoreBar.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'

const WEIGHTS = [
  { label: 'Criticality', value: 30, color: '#74c69d' },
  { label: 'Toxicity',    value: 35, color: '#52b788' },
  { label: 'GHG Score',  value: 35, color: '#40916c' },
]

const GRADES = [
  ['A', '#d4f0d8', '#1a6b2e', '≥70'],
  ['B', '#fef3cd', '#7a5c00', '40-69'],
  ['C', '#ffe0cc', '#883a00', '20-39'],
  ['D', '#ffd5d5', '#8b0000', '<20'],
]

const SIDEBAR_BG = '#132d1e'

export default function Sidebar({ open, onToggle }) {
  const { online, health } = useBackendHealth()
  const { t } = useLanguage()

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.aside
            key="sidebar"
            className="fixed top-16 left-0 bottom-0 z-30 w-60 overflow-y-auto flex flex-col"
            style={{ background: SIDEBAR_BG }}
            initial={{ x: -240, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -240, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
          >
            <div className="flex flex-col gap-5 p-5 flex-1">
              {/* Engine status */}
              <div>
                <p className="text-[9px] text-white/35 uppercase tracking-widest mb-2 font-semibold">{t('sidebar.engineStatus')}</p>
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0 transition-colors"
                    style={{ backgroundColor: online ? '#4ade80' : '#f87171' }}
                  />
                  <span className="text-sm text-white/85 truncate font-medium">
                    {online ? (health?.engine || t('sidebar.online')) : t('sidebar.offline')}
                  </span>
                </div>
                {online && health && (
                  <div className="mt-2 space-y-0.5 text-[10px] text-white/35">
                    <div>{t('sidebar.analysisPipeline')}: {health.rag || '—'}</div>
                    <div>{t('sidebar.aiEngine')}: {health.groq_ready ? '✓ Ready' : '— Not configured'}</div>
                  </div>
                )}
                {!online && (
                  <p className="mt-1 text-[10px] text-red-400/60 leading-relaxed">
                    {t('sidebar.startBackend')} <span className="font-mono">uvicorn main:app</span>
                  </p>
                )}
              </div>

              <div className="border-t border-white/8" />

              {/* Scoring weights */}
              <div>
                <p className="text-[9px] text-white/35 uppercase tracking-widest mb-3 font-semibold">{t('sidebar.scoringWeights')}</p>
                <div className="space-y-3">
                  {WEIGHTS.map(w => (
                    <ScoreBar key={w.label} label={w.label} value={w.value} color={w.color} />
                  ))}
                </div>
                <p className="text-[9px] text-white/25 mt-2">S = w_crit + w_tox + w_ghg</p>
              </div>

              <div className="border-t border-white/8" />

              {/* About */}
              <div>
                <p className="text-[9px] text-white/35 uppercase tracking-widest mb-2 font-semibold">{t('sidebar.about')}</p>
                <p className="text-[11px] text-white/45 leading-relaxed">{t('sidebar.aboutText')}</p>
              </div>
            </div>

            {/* Grade scale */}
            <div className="p-4 border-t border-white/8 flex-shrink-0">
              <p className="text-[9px] text-white/35 uppercase tracking-widest mb-2 font-semibold">{t('sidebar.gradeScale')}</p>
              <div className="grid grid-cols-4 gap-1 mb-1">
                {GRADES.map(([g, bg, color]) => (
                  <div key={g} className="rounded py-1.5 text-center" style={{ backgroundColor: bg }}>
                    <span className="font-mono text-xs font-bold" style={{ color }}>{g}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-4 text-center">
                {GRADES.map(([g, , , range]) => (
                  <span key={g} className="text-[8px] text-white/25">{range}</span>
                ))}
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Edge toggle tab */}
      <motion.button
        className="fixed top-1/2 -translate-y-1/2 z-30 text-white/60 hover:text-white rounded-r-[6px] px-1.5 py-3 shadow-lg transition-colors hidden lg:flex items-center"
        style={{ background: SIDEBAR_BG }}
        animate={{ left: open ? '240px' : '0px' }}
        transition={{ type: 'spring', stiffness: 280, damping: 26 }}
        onClick={onToggle}
        aria-label="Toggle sidebar"
      >
        <svg width="10" height="14" viewBox="0 0 10 14" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ transform: open ? 'scaleX(-1)' : 'none' }}
        >
          <polyline points="2,2 8,7 2,12" />
        </svg>
      </motion.button>
    </>
  )
}
