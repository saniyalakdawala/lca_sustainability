import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useLanguage } from '../../contexts/LanguageContext.jsx'

const LANGS = [
  { code: 'en', native: 'English', label: 'English', flag: '🇬🇧', script: 'Latin' },
  { code: 'kn', native: 'ಕನ್ನಡ',   label: 'Kannada', flag: '🇮🇳', script: 'ಕನ್ನಡ ಲಿಪಿ' },
]

export default function LanguageSwitcher() {
  const { lang, setLang } = useLanguage()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  const current = LANGS.find(l => l.code === lang) || LANGS[0]

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <div ref={ref} className="relative">
      {/* Trigger button */}
      <motion.button
        onClick={() => setOpen(o => !o)}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors select-none"
        style={{
          background: open ? 'rgba(255,255,255,0.15)' : 'rgba(255,255,255,0.08)',
          borderColor: open ? 'rgba(116,198,157,0.5)' : 'rgba(255,255,255,0.12)',
          color: 'rgba(255,255,255,0.85)',
        }}
      >
        <span className="text-sm leading-none">{current.flag}</span>
        <span className="text-xs font-medium hidden sm:block" style={{ fontFamily: lang === 'kn' ? 'sans-serif' : 'inherit' }}>
          {current.native}
        </span>
        <motion.svg
          animate={{ rotate: open ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          width="10" height="10" viewBox="0 0 10 10" fill="none"
          stroke="rgba(255,255,255,0.45)" strokeWidth="1.8" strokeLinecap="round"
        >
          <polyline points="2,3.5 5,6.5 8,3.5" />
        </motion.svg>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="absolute right-0 top-full mt-2 z-50 overflow-hidden"
            style={{
              width: '220px',
              background: 'linear-gradient(160deg, #132d1e 0%, #0c1f12 100%)',
              border: '1px solid rgba(116,198,157,0.18)',
              borderRadius: '14px',
              boxShadow: '0 20px 60px rgba(0,0,0,0.5), 0 4px 16px rgba(45,106,79,0.25)',
            }}
          >
            {/* Header */}
            <div className="px-4 py-3 border-b" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em]" style={{ color: 'rgba(116,198,157,0.7)' }}>
                🌐 Language · ಭಾಷೆ
              </p>
            </div>

            {/* Options */}
            <div className="p-2">
              {LANGS.map((l) => {
                const active = lang === l.code
                return (
                  <motion.button
                    key={l.code}
                    onClick={() => { setLang(l.code); setOpen(false) }}
                    className="w-full flex items-center gap-3 px-3 py-3 rounded-xl text-left transition-colors relative overflow-hidden"
                    style={{
                      background: active ? 'rgba(116,198,157,0.12)' : 'transparent',
                      border: active ? '1px solid rgba(116,198,157,0.2)' : '1px solid transparent',
                    }}
                    whileHover={{ background: active ? 'rgba(116,198,157,0.15)' : 'rgba(255,255,255,0.06)' }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Flag */}
                    <span className="text-2xl flex-shrink-0 leading-none">{l.flag}</span>

                    {/* Names */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold leading-tight" style={{ color: active ? '#74c69d' : 'rgba(255,255,255,0.88)' }}>
                        {l.native}
                      </p>
                      {l.native !== l.label && (
                        <p className="text-[10px] mt-0.5" style={{ color: 'rgba(255,255,255,0.35)' }}>
                          {l.label} · {l.script}
                        </p>
                      )}
                    </div>

                    {/* Active check */}
                    {active && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                        style={{ background: 'rgba(116,198,157,0.2)', border: '1px solid rgba(116,198,157,0.4)' }}
                      >
                        <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                          <polyline points="1.5,4.5 3.5,6.5 7.5,2.5" stroke="#74c69d" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </motion.div>
                    )}
                  </motion.button>
                )
              })}
            </div>

            {/* Footer note */}
            <div className="px-4 py-2.5 border-t" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
              <p className="text-[9px] text-center" style={{ color: 'rgba(255,255,255,0.2)' }}>
                Powered by AI4LCA · ಸ್ಥಳೀಕರಣ
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
