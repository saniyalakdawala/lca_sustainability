import axios from 'axios'

const api = axios.create({
  baseURL: 'http://127.0.0.1:8000/api/v1',
  timeout: 120000,
})

export const checkHealth = () => api.get('/health')

export const uploadBOM = (file, lang = 'en') => {
  const form = new FormData()
  form.append('file', file)
  return api.post(`/upload-bom?lang=${lang}`, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

export const getHotspots = () => api.get('/analytics/hotspots')

export const getVisualizations = () => api.get('/visualizations')

export const scoreMaterial = (materialName, quantityKg = 1.0, lifecycleStage = null, lang = 'en') => {
  const params = { quantity_kg: quantityKg, lang }
  if (lifecycleStage) params.lifecycle_stage = lifecycleStage
  return api.get(`/scoring/${encodeURIComponent(materialName)}`, { params })
}

export const ragMatch = (materialName, quantityKg = 1.0, lifecycleStage = null) =>
  api.post('/rag/match', {
    material_name: materialName,
    quantity_kg: quantityKg,
    lifecycle_stage: lifecycleStage,
  })

export const getEcoDesignSuggestions = (components, lang = 'en') =>
  api.post('/suggestions/eco-design', { components, lang })

export const getChartComponentImpact = () => api.get('/charts/component-impact')
export const getChartGHGEmissions = () => api.get('/charts/ghg-emissions')

export default api
