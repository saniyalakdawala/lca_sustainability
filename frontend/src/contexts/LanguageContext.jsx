import { createContext, useContext, useState } from 'react'
import { translations } from '../i18n/translations.js'

const LanguageContext = createContext(null)

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try { return localStorage.getItem('ai4lca_lang') || 'en' } catch { return 'en' }
  })

  const t = (key) => {
    const parts = key.split('.')
    let val = translations[lang]
    for (const p of parts) val = val?.[p]
    return val ?? key
  }

  const setLang = (l) => {
    setLangState(l)
    try { localStorage.setItem('ai4lca_lang', l) } catch {}
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider')
  return ctx
}
