import { useState, useCallback } from 'react'
import { uploadBOM, getEcoDesignSuggestions } from '../utils/api.js'

export const STEPS = [
  'Parsing & reading your CSV',
  'Matching materials to LCA data',
  'Scoring & grading components',
  'Generating sustainability report',
]

export default function useBOMAnalysis() {
  const [phase, setPhase] = useState('idle') // idle | preview | loading | results | error
  const [file, setFile] = useState(null)
  const [csvPreview, setCsvPreview] = useState(null)
  const [analysis, setAnalysis] = useState(null)
  const [suggestions, setSuggestions] = useState(null)
  const [loadingStep, setLoadingStep] = useState(0)
  const [error, setError] = useState(null)

  const previewCSV = useCallback(async (f) => {
    setFile(f)
    try {
      const text = await f.text()
      const lines = text.trim().split('\n')
      const rawHeaders = lines[0].split(',').map(h => h.replace(/"/g, '').trim())
      const sample = lines.slice(1, 6).map(line => {
        const vals = line.split(',').map(v => v.replace(/"/g, '').trim())
        return Object.fromEntries(rawHeaders.map((h, i) => [h, vals[i] ?? '']))
      })
      setCsvPreview({ rows: lines.length - 1, cols: rawHeaders.length, headers: rawHeaders, sample })
      setPhase('preview') // set AFTER csvPreview is ready — prevents null crash in CSVPreview
    } catch {
      setError('Could not read the file. Please check it is a valid CSV.')
      setPhase('error')
    }
  }, [])

  const runAnalysis = useCallback(async () => {
    if (!file) return
    setPhase('loading')
    setLoadingStep(0)
    setError(null)

    // Advance steps visually while the real request is in flight
    const timers = [
      setTimeout(() => setLoadingStep(1), 900),
      setTimeout(() => setLoadingStep(2), 2500),
      setTimeout(() => setLoadingStep(3), 4500),
    ]

    try {
      const { data } = await uploadBOM(file)
      timers.forEach(clearTimeout)
      setLoadingStep(3)

      await new Promise(r => setTimeout(r, 500)) // let "Complete" step render
      setAnalysis(data)
      setPhase('results')

      // Non-critical: fetch structured eco-design suggestions asynchronously
      if (data.component_analysis?.length) {
        getEcoDesignSuggestions(data.component_analysis)
          .then(({ data: sug }) => setSuggestions(sug))
          .catch(() => {}) // suggestions are optional
      }
    } catch (err) {
      timers.forEach(clearTimeout)
      setError(err.response?.data?.detail || err.message || 'Analysis failed')
      setPhase('error')
    }
  }, [file])

  const reset = useCallback(() => {
    setPhase('idle')
    setFile(null)
    setCsvPreview(null)
    setAnalysis(null)
    setSuggestions(null)
    setLoadingStep(0)
    setError(null)
  }, [])

  return {
    phase, file, csvPreview, analysis, suggestions,
    loadingStep, error, steps: STEPS,
    previewCSV, runAnalysis, reset,
  }
}
