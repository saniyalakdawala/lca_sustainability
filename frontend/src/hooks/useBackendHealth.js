import { useState, useEffect, useCallback } from 'react'
import { checkHealth } from '../utils/api.js'

/* Polls /health every intervalMs. Returns { health, online, refetch }. */
export default function useBackendHealth(intervalMs = 30000) {
  const [health, setHealth] = useState(null)
  const [online, setOnline] = useState(false)

  const check = useCallback(async () => {
    try {
      const { data } = await checkHealth()
      setHealth(data)
      setOnline(true)
    } catch {
      setHealth(null)
      setOnline(false)
    }
  }, [])

  useEffect(() => {
    check()
    const id = setInterval(check, intervalMs)
    return () => clearInterval(id)
  }, [check, intervalMs])

  return { health, online, refetch: check }
}
