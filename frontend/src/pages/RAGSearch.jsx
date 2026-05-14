import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import useRAGSearch from '../hooks/useRAGSearch.js'
import { useLanguage } from '../contexts/LanguageContext.jsx'
import KPICard from '../components/ui/KPICard.jsx'
import GradeBadge from '../components/ui/GradeBadge.jsx'
import ScoreBar from '../components/ui/ScoreBar.jsx'
import SectionTitle from '../components/ui/SectionTitle.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import ErrorBox from '../components/ui/ErrorBox.jsx'
import { fmtScore, fmtNumber, confidenceColor } from '../utils/formatters.js'

const LIFECYCLE_STAGES = [
  'Raw Material Extraction',
  'Manufacturing',
  'Transport',
  'Use Phase',
  'End of Life',
  'Product-as-a-Service',
]

const inputCls =
  'w-full px-4 py-2.5 rounded-[8px] border border-olive/30 bg-white text-cocoa text-sm focus:outline-none focus:border-caramel transition-colors placeholder:text-olive/40'

export default function RAGSearch() {
  const [material, setMaterial] = useState('')
  const [qty, setQty] = useState(1.0)
  const [stage, setStage] = useState('')
  const { loading, result, error, search, clear } = useRAGSearch()
  const { t } = useLanguage()

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!material.trim()) return
    search(material.trim(), qty, stage || null)
  }

  return (
    <div className="min-h-screen px-4 py-10 lg:px-10">
      <div className="max-w-[680px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          {/* Header */}
          <h1 className="font-display text-2xl font-bold text-cocoa mb-1">{t('material.pageTitle')}</h1>
          <p className="text-sm text-olive mb-8">{t('material.pageSubtitle')}</p>

          {/* Search form */}
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-[12px] shadow-card border border-olive/20 p-6 space-y-4"
          >
            <div>
              <label className="block text-[10px] font-semibold text-olive uppercase tracking-widest mb-1.5">
                {t('material.materialName')}
              </label>
              <input
                type="text"
                className={inputCls}
                placeholder={t('material.placeholder')}
                value={material}
                onChange={e => setMaterial(e.target.value)}
                disabled={loading}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-semibold text-olive uppercase tracking-widest mb-1.5">
                  {t('material.quantity')}
                </label>
                <input
                  type="number"
                  min="0.001"
                  step="any"
                  className={inputCls}
                  value={qty}
                  onChange={e => setQty(parseFloat(e.target.value) || 1)}
                  disabled={loading}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold text-olive uppercase tracking-widest mb-1.5">
                  {t('material.lifecycle')}
                </label>
                <select
                  className={inputCls}
                  value={stage}
                  onChange={e => setStage(e.target.value)}
                  disabled={loading}
                >
                  <option value="">{t('material.anyStage')}</option>
                  {LIFECYCLE_STAGES.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={loading || !material.trim()}
              className="w-full py-3 rounded-[8px] bg-caramel-dark text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
              whileHover={{ scale: 1.01, boxShadow: '0 4px 20px rgba(116,48,20,0.3)' }}
              whileTap={{ scale: 0.98 }}
            >
              {loading ? (
                <><LoadingSpinner size="sm" /><span>{t('material.calculating')}</span></>
              ) : (
                t('material.calculateBtn')
              )}
            </motion.button>
          </form>

          {/* Error */}
          {error && (
            <div className="mt-4">
              <ErrorBox message={error} onRetry={clear} />
            </div>
          )}

          {/* Results */}
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.35 }}
                className="mt-8 space-y-5"
              >
                {/* Scoring context banner */}
                <div className="flex items-start gap-3 bg-forest/5 border border-forest/20 rounded-xl px-4 py-3">
                  <span className="text-base flex-shrink-0 mt-0.5">ℹ️</span>
                  <p className="text-xs text-cocoa/70 leading-relaxed">
                    <span className="font-semibold text-cocoa">{t('material.scoringNote')}</span>{' '}
                    {t('material.scoringDesc')}{' '}
                    {t('material.scoringScale')}
                  </p>
                </div>

                {/* KPI grid */}
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: t('material.kpiGrade'),  value: <GradeBadge grade={result.grade} size="lg" />, accent: 'caramel' },
                    { label: t('material.kpiScore'),  value: fmtScore(typeof result.composite_score === 'number' ? 100 - result.composite_score : null), unit: '/ 100', accent: (100 - (result.composite_score || 0)) >= 40 ? 'forest' : 'wine' },
                    { label: t('material.kpiHotspot'), value: result.is_hotspot ? '⚠ Yes' : 'No', accent: result.is_hotspot ? 'wine' : 'olive' },
                    { label: t('material.kpiGHG'),    value: fmtScore(typeof result.score_breakdown?.ghg === 'number' ? 100 - result.score_breakdown.ghg : null), unit: '/ 100', accent: (100 - (result.score_breakdown?.ghg || 0)) >= 40 ? 'forest' : 'wine' },
                  ].map((kpi, i) => (
                    <motion.div
                      key={kpi.label}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                    >
                      <KPICard {...kpi} />
                    </motion.div>
                  ))}
                </div>

                {/* Score breakdown bars */}
                <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
                  <SectionTitle>{t('material.breakdown')}</SectionTitle>
                  <p className="text-[10px] text-olive/60 mb-3">{t('material.breakdownNote')}</p>
                  <div className="space-y-4 mt-2">
                    <ScoreBar label={t('material.lowCrit')} value={100 - (result.score_breakdown?.criticality || 0)} color="#2d6a4f" />
                    <ScoreBar label={t('material.lowTox')}  value={100 - (result.score_breakdown?.toxicity    || 0)} color="#40916c" />
                    <ScoreBar label={t('material.lowGHG')}  value={100 - (result.score_breakdown?.ghg         || 0)} color="#52b788" />
                  </div>
                </div>

                {/* LCA Impact Values */}
                <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
                  <SectionTitle>{t('material.lcaImpact')}</SectionTitle>
                  <table className="w-full text-sm mt-2">
                    <tbody className="divide-y divide-olive/10">
                      {[
                        [t('material.climate'), `${fmtNumber(result.lca_impacts?.climate_change_kg_co2eq, 4)} kg CO2eq / kg`],
                        [t('material.toxicity'), fmtNumber(result.lca_impacts?.human_toxicity, 6)],
                        [t('material.metal'),   `${fmtNumber(result.lca_impacts?.metal_depletion, 4)} kg Fe-eq / kg`],
                      ].map(([label, value]) => (
                        <tr key={label}>
                          <td className="py-2 text-olive font-medium">{label}</td>
                          <td className="py-2 font-mono text-cocoa text-right">{value}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* LCA Reference Data card */}
                {result.rag_match && (
                  <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
                    <SectionTitle>{t('material.lcaRef')}</SectionTitle>
                    <div className="space-y-2.5 mt-1">
                      <Row label={t('material.refProcess')} value={result.rag_match.matched_process || result.rag_match.process} mono={false} />
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-olive">{t('material.dataQuality')}</span>
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded capitalize"
                          style={{
                            color: confidenceColor(result.rag_match.confidence),
                            backgroundColor: `${confidenceColor(result.rag_match.confidence)}1a`,
                          }}
                        >
                          {result.rag_match.confidence}
                        </span>
                      </div>
                      {result.rag_match.is_synthetic && (
                        <p className="text-xs text-amber-700 bg-amber-50 rounded-[6px] p-2">
                          {t('material.synthetic')}
                        </p>
                      )}
                      {result.rag_match.llm_reasoning && (
                        <div className="pt-2 border-t border-olive/10">
                          <p className="text-[10px] text-olive uppercase tracking-wider mb-1">{t('material.llmReasoning')}</p>
                          <p className="text-xs text-cocoa/75 leading-relaxed italic">
                            {result.rag_match.llm_reasoning}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Groq suggestions */}
                {result.groq_suggestions && (
                  <div className="bg-[#faf6ee] rounded-[12px] border-l-4 border-caramel p-5">
                    <SectionTitle>{t('material.ecoDesign')}</SectionTitle>
                    <p className="text-sm text-cocoa/80 leading-relaxed italic mt-1">
                      {result.groq_suggestions}
                    </p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  )
}

function Row({ label, value, mono = true }) {
  return (
    <div className="flex justify-between items-start gap-4">
      <span className="text-xs text-olive flex-shrink-0">{label}</span>
      <span className={`text-xs text-cocoa text-right ${mono ? 'font-mono' : 'font-medium'} max-w-[64%]`}>
        {value}
      </span>
    </div>
  )
}
