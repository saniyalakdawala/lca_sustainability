import { useState, useCallback } from 'react'
import { scoreMaterial } from '../utils/api.js'
import { useLanguage } from '../contexts/LanguageContext.jsx'

export default function useRAGSearch() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const { lang } = useLanguage()

  const search = useCallback(async (materialName, quantityKg, lifecycleStage) => {
    setLoading(true)
    setError(null)
    setResult(null)
    try {
      const { data } = await scoreMaterial(materialName, quantityKg, lifecycleStage, lang)
      setResult(data)
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Search failed')
    } finally {
      setLoading(false)
    }
  }, [lang])

  const clear = useCallback(() => {
    setResult(null)
    setError(null)
  }, [])

  return { loading, result, error, search, clear }
}
