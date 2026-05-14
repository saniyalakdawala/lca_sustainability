import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../contexts/LanguageContext.jsx'
import LoadingSpinner from '../components/ui/LoadingSpinner.jsx'
import ErrorBox from '../components/ui/ErrorBox.jsx'
import SectionTitle from '../components/ui/SectionTitle.jsx'
import { uploadBOM, getEcoDesignSuggestions } from '../utils/api.js'

const API_BASE = 'http://127.0.0.1:8000/api/v1'

const CATEGORY_COLORS = {
  Plastic:    { bg: '#e8f4f8', color: '#0077aa' },
  Metal:      { bg: '#f0f4e8', color: '#3a6a1a' },
  Electronic: { bg: '#f4e8f8', color: '#6a1a7a' },
  Glass:      { bg: '#e8f0f8', color: '#1a4a7a' },
  Rubber:     { bg: '#f8f0e8', color: '#7a4a1a' },
  Fabric:     { bg: '#f8e8ec', color: '#7a1a3a' },
  Other:      { bg: '#f4f4f0', color: '#5a5a4a' },
}

export default function ProductScanner() {
  const { t, lang } = useLanguage()
  const navigate = useNavigate()

  const [tab, setTab] = useState('upload')       // 'upload' | 'camera'
  const [dragActive, setDragActive] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [scanning, setScanning] = useState(false)
  const [analysing, setAnalysing] = useState(false)
  const [scanned, setScanned] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [components, setComponents] = useState([])

  const uploadRef = useRef(null)
  const cameraRef = useRef(null)

  const loadImage = (file) => {
    if (!file || !file.type.startsWith('image/')) return
    setImageFile(file)
    setResult(null)
    setScanned(false)
    setError(null)
    const reader = new FileReader()
    reader.onload = (e) => setImagePreview(e.target.result)
    reader.readAsDataURL(file)
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragActive(false)
    const file = e.dataTransfer.files?.[0]
    if (file) loadImage(file)
  }, [])

  // ── Scan via vision API ─────────────────────────────────────────────────────
  const handleScan = async () => {
    if (!imageFile) return
    setScanning(true)
    setError(null)

    try {
      const reader = new FileReader()
      const b64 = await new Promise((res, rej) => {
        reader.onload = (e) => res(e.target.result.split(',')[1])
        reader.onerror = rej
        reader.readAsDataURL(imageFile)
      })

      const resp = await fetch(`${API_BASE}/scan-product`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image_b64: b64, mime_type: imageFile.type }),
      })
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({ detail: 'Scan failed' }))
        throw new Error(err.detail || 'Scan failed')
      }
      const data = await resp.json()
      setResult(data)
      setComponents(data.components || [])
      setScanned(true)
    } catch (e) {
      setError(e.message)
    } finally {
      setScanning(false)
    }
  }

  // ── Analyse: build CSV → POST upload-bom → navigate to /analyze with results ──
  const handleAnalyse = async () => {
    if (!components.length) return
    setAnalysing(true)
    setError(null)

    try {
      // Build CSV from detected components
      const header = 'component,material_name,quantity_kg,lifecycle_stage'
      const rows = components.map((c, i) =>
        `C${i + 1},"${c.name_en.replace(/"/g, '')}",${c.estimated_qty_kg || 1},"${c.lifecycle_stage || 'Manufacturing'}"`
      )
      const csvText = [header, ...rows].join('\n')
      const csvBlob = new Blob([csvText], { type: 'text/csv' })
      const csvFile = new File([csvBlob], 'scanner_bom.csv', { type: 'text/csv' })

      // POST to upload-bom with current language
      const { data: analysis } = await uploadBOM(csvFile, lang)

      // Fetch eco-design suggestions in background (non-blocking)
      let suggestions = null
      try {
        if (analysis.component_analysis?.length) {
          const { data: sug } = await getEcoDesignSuggestions(analysis.component_analysis, lang)
          suggestions = sug
        }
      } catch { /* suggestions are optional */ }

      // Navigate to BOM results page with pre-computed data
      navigate('/analyze', { state: { analysis, suggestions } })
    } catch (e) {
      setError(e.response?.data?.detail || e.message || 'Analysis failed')
    } finally {
      setAnalysing(false)
    }
  }

  const reset = () => {
    setImageFile(null)
    setImagePreview(null)
    setResult(null)
    setScanned(false)
    setError(null)
    setComponents([])
  }

  return (
    <div className="min-h-screen px-4 py-10 lg:px-10">
      <div className="max-w-[720px] mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>

          {/* Header */}
          <h1 className="font-display text-2xl font-bold text-cocoa mb-1">{t('scan.pageTitle')}</h1>
          <p className="text-sm text-olive mb-6">{t('scan.pageSubtitle')}</p>

          {!scanned ? (
            <>
              {/* Camera / Upload tabs */}
              <div className="flex gap-1 mb-4 bg-batter/40 p-1 rounded-[10px] w-fit">
                {[
                  { key: 'upload', icon: '📁', label: t('scan.tabUpload') },
                  { key: 'camera', icon: '📷', label: t('scan.tabCamera') },
                ].map(({ key, icon, label }) => (
                  <button
                    key={key}
                    onClick={() => { setTab(key); reset() }}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-[8px] text-sm font-medium transition-all ${
                      tab === key
                        ? 'bg-white text-cocoa shadow-sm'
                        : 'text-olive/60 hover:text-olive'
                    }`}
                  >
                    <span>{icon}</span> {label}
                  </button>
                ))}
              </div>

              {/* Upload zone */}
              {tab === 'upload' && (
                <div
                  className={`relative rounded-[14px] border-2 border-dashed transition-colors cursor-pointer overflow-hidden
                    ${dragActive ? 'border-caramel bg-caramel/5' : 'border-olive/30 bg-white hover:border-caramel/60'}`}
                  style={{ minHeight: 220 }}
                  onDrop={handleDrop}
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true) }}
                  onDragLeave={() => setDragActive(false)}
                  onClick={() => !imagePreview && uploadRef.current?.click()}
                >
                  <input ref={uploadRef} type="file" accept="image/*" className="hidden"
                    onChange={e => loadImage(e.target.files?.[0])} />

                  {imagePreview ? (
                    <div className="relative">
                      <img src={imagePreview} alt="Product"
                        className="w-full max-h-[320px] object-contain rounded-[12px] p-2" />
                      <button onClick={(e) => { e.stopPropagation(); reset() }}
                        className="absolute top-3 right-3 w-7 h-7 rounded-full bg-cocoa/70 text-white text-xs flex items-center justify-center hover:bg-cocoa">
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 px-8 gap-3">
                      <CameraIcon />
                      <p className="font-semibold text-cocoa text-base">
                        {dragActive ? t('scan.uploadRelease') : t('scan.uploadTitle')}
                      </p>
                      <p className="text-xs text-olive/60">{t('scan.uploadSub')}</p>
                      <div className="flex gap-4 mt-1 flex-wrap justify-center">
                        {[t('scan.tip1'), t('scan.tip2'), t('scan.tip3')].map((tip, i) => (
                          <span key={i} className="flex items-center gap-1 text-[10px] text-olive/50">
                            <span className="text-caramel">✓</span> {tip}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Camera capture zone */}
              {tab === 'camera' && (
                <div className="rounded-[14px] border-2 border-olive/30 bg-white overflow-hidden"
                  style={{ minHeight: 220 }}>
                  {imagePreview ? (
                    <div className="relative">
                      <img src={imagePreview} alt="Captured"
                        className="w-full max-h-[320px] object-contain rounded-[12px] p-2" />
                      <button onClick={reset}
                        className="absolute top-3 right-3 w-7 h-7 rounded-full bg-cocoa/70 text-white text-xs flex items-center justify-center hover:bg-cocoa">
                        ×
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 px-8 gap-4">
                      <CameraIcon />
                      <p className="text-sm text-cocoa font-medium">{t('scan.cameraPrompt')}</p>
                      <motion.button
                        onClick={() => cameraRef.current?.click()}
                        className="px-6 py-2.5 bg-caramel-dark text-white text-sm font-semibold rounded-[8px] shadow"
                        whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                      >
                        {t('scan.openCamera')}
                      </motion.button>
                      <p className="text-[10px] text-olive/40">{t('scan.cameraNote')}</p>
                    </div>
                  )}
                  {/* Hidden camera input — capture="environment" opens rear camera on mobile */}
                  <input ref={cameraRef} type="file" accept="image/*" capture="environment"
                    className="hidden" onChange={e => loadImage(e.target.files?.[0])} />
                </div>
              )}

              {/* Scan button */}
              {imagePreview && (
                <motion.button
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  onClick={handleScan}
                  disabled={scanning}
                  className="mt-4 w-full py-3 rounded-[8px] bg-caramel-dark text-white font-semibold text-sm disabled:opacity-50 flex items-center justify-center gap-2 shadow-md"
                  whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                >
                  {scanning ? <><LoadingSpinner size="sm" /><span>{t('scan.scanning')}</span></> : t('scan.scanBtn')}
                </motion.button>
              )}

              {error && (
                <div className="mt-4"><ErrorBox message={error} onRetry={() => setError(null)} /></div>
              )}
            </>
          ) : (
            /* ── Results phase ─────────────────────────────────────────────── */
            <AnimatePresence>
              <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }} className="space-y-5">

                {/* Product description */}
                {result?.product_description && (
                  <div className="flex items-start gap-3 bg-forest/5 border border-forest/20 rounded-xl px-4 py-3">
                    <span className="text-base flex-shrink-0 mt-0.5">🔍</span>
                    <p className="text-sm text-cocoa/80 leading-relaxed italic">{result.product_description}</p>
                  </div>
                )}

                {imagePreview && (
                  <img src={imagePreview} alt="Scanned"
                    className="w-full max-h-[200px] object-contain rounded-[12px] border border-olive/15 bg-white p-2" />
                )}

                {/* Components table */}
                <div className="bg-white rounded-[12px] shadow-card border border-olive/20 p-5">
                  <SectionTitle>{t('scan.detected')}</SectionTitle>
                  <p className="text-[10px] text-olive/60 mb-3">{t('scan.detectedSub')}</p>

                  {components.length === 0 ? (
                    <p className="text-sm text-olive/60 py-4 text-center">{t('scan.noResult')}</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-olive/10">
                            <th className="text-left py-2 text-[10px] font-semibold text-olive uppercase tracking-wider">{t('scan.colMaterial')}</th>
                            <th className="text-right py-2 text-[10px] font-semibold text-olive uppercase tracking-wider pr-2">{t('scan.colQty')}</th>
                            <th className="text-center py-2 text-[10px] font-semibold text-olive uppercase tracking-wider">{t('scan.colCategory')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-olive/8">
                          {components.map((c, i) => {
                            const style = CATEGORY_COLORS[c.category] || CATEGORY_COLORS.Other
                            return (
                              <motion.tr key={i}
                                initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.05 }}>
                                <td className="py-2.5 pr-3">
                                  <p className="font-medium text-cocoa text-xs">
                                    {lang === 'kn' && c.name_kn ? c.name_kn : c.name_en}
                                  </p>
                                  {lang === 'kn' && c.name_kn && (
                                    <p className="text-[10px] text-olive/50">{c.name_en}</p>
                                  )}
                                </td>
                                <td className="py-2.5 pr-2">
                                  <input
                                    type="number" min="0.001" step="any"
                                    value={c.estimated_qty_kg}
                                    onChange={e => {
                                      const updated = [...components]
                                      updated[i] = { ...updated[i], estimated_qty_kg: parseFloat(e.target.value) || 1 }
                                      setComponents(updated)
                                    }}
                                    className="w-20 px-2 py-1 text-right border border-olive/20 rounded text-xs bg-transparent focus:outline-none focus:border-caramel"
                                  />
                                </td>
                                <td className="py-2.5 text-center">
                                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                                    style={{ backgroundColor: style.bg, color: style.color }}>
                                    {c.category}
                                  </span>
                                </td>
                              </motion.tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {error && (
                  <div><ErrorBox message={error} onRetry={() => setError(null)} /></div>
                )}

                {/* Action buttons */}
                <div className="flex gap-3">
                  <button onClick={reset}
                    className="flex-shrink-0 px-4 py-2.5 rounded-[8px] border border-olive/30 text-olive text-sm font-medium hover:bg-olive/5 transition-colors">
                    {t('scan.newScan')}
                  </button>
                  {components.length > 0 && (
                    <motion.button
                      onClick={handleAnalyse}
                      disabled={analysing}
                      className="flex-1 py-2.5 rounded-[8px] bg-caramel-dark text-white font-semibold text-sm shadow-md disabled:opacity-60 flex items-center justify-center gap-2"
                      whileHover={{ scale: analysing ? 1 : 1.01 }} whileTap={{ scale: analysing ? 1 : 0.98 }}
                    >
                      {analysing
                        ? <><LoadingSpinner size="sm" /><span>{t('scan.analysing')}</span></>
                        : t('scan.analyseBtn')}
                    </motion.button>
                  )}
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </motion.div>
      </div>
    </div>
  )
}

function CameraIcon() {
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#a0835a" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" className="opacity-60">
      <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
      <circle cx="12" cy="13" r="4" />
    </svg>
  )
}
