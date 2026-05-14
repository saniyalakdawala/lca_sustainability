import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import useBackendHealth from '../../hooks/useBackendHealth.js'
import LanguageSwitcher from '../ui/LanguageSwitcher.jsx'
import { useLanguage } from '../../contexts/LanguageContext.jsx'

const LeafIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z" />
    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
  </svg>
)

const HamburgerIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="3" y1="6" x2="21" y2="6" />
    <line x1="3" y1="12" x2="21" y2="12" />
    <line x1="3" y1="18" x2="21" y2="18" />
  </svg>
)

export default function Navbar({ onSidebarToggle }) {
  const { online, health } = useBackendHealth()
  const { t } = useLanguage()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const TABS = [
    { to: '/', label: t('nav.home') },
    { to: '/analyze', label: t('nav.bomAnalysis') },
    { to: '/material', label: t('nav.materialSearch') },
    { to: '/scan', label: t('nav.productScanner') },
  ]

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 h-16 backdrop-blur-sm border-b border-white/10 flex items-center px-4 lg:px-6 gap-3" style={{ background: 'rgba(27,67,50,0.97)' }}>
        {/* Sidebar toggle */}
        <button
          onClick={onSidebarToggle}
          className="hidden lg:flex items-center justify-center w-8 h-8 rounded hover:bg-white/10 transition-colors text-white/60 hover:text-white"
          aria-label="Toggle sidebar"
        >
          <HamburgerIcon />
        </button>

        {/* Logo */}
        <NavLink to="/" className="flex items-center gap-2 text-batter select-none">
          <LeafIcon />
          <span className="font-display text-lg font-semibold tracking-tight">AI4LCA</span>
        </NavLink>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-1 ml-3">
          {TABS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `relative px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                  isActive ? 'text-batter' : 'text-white/55 hover:text-white/90'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {label}
                  {isActive && (
                    <motion.span
                      layoutId="nav-underline"
                      className="absolute bottom-0 left-2 right-2 h-0.5 rounded-full bg-caramel"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        <div className="flex-1" />

        {/* Engine status */}
        <div className="flex items-center gap-1.5">
          <span
            className="w-2 h-2 rounded-full flex-shrink-0 transition-colors"
            style={{ backgroundColor: online ? '#4ade80' : '#f87171' }}
          />
          <span className="text-xs text-white/40 hidden sm:block truncate max-w-[140px]">
            {online ? (health?.engine || t('nav.engineOnline')) : t('nav.engineOffline')}
          </span>
        </div>

        {/* Language switcher */}
        <LanguageSwitcher />

        {/* Mobile hamburger */}
        <button
          className="md:hidden flex items-center justify-center w-8 h-8 rounded hover:bg-white/10 transition-colors text-white/70"
          onClick={() => setDrawerOpen(true)}
          aria-label={t('nav.openMenu')}
        >
          <HamburgerIcon />
        </button>
      </nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.div
              className="fixed inset-0 z-40 bg-black/50"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setDrawerOpen(false)}
            />
            <motion.div
              className="fixed top-0 right-0 z-50 h-full w-64 shadow-2xl flex flex-col pt-16 px-4 pb-8"
              style={{ background: '#1b4332' }}
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            >
              <button
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-white/60 hover:text-white rounded"
                onClick={() => setDrawerOpen(false)}
              >✕</button>
              <div className="space-y-1 mt-2">
                {TABS.map(({ to, label }) => (
                  <NavLink
                    key={to} to={to} end={to === '/'}
                    onClick={() => setDrawerOpen(false)}
                    className={({ isActive }) =>
                      `block px-4 py-3 rounded-[8px] text-sm font-medium transition-colors ${
                        isActive ? 'bg-caramel text-white' : 'text-white/65 hover:text-white hover:bg-white/10'
                      }`
                    }
                  >
                    {label}
                  </NavLink>
                ))}
              </div>
              <div className="mt-4 px-2">
                <LanguageSwitcher />
              </div>
              <div className="mt-auto pt-6 border-t border-batter/10 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: online ? '#4ade80' : '#f87171' }} />
                <span className="text-xs text-white/40">
                  {online ? t('nav.engineOnline') : t('nav.engineOffline')}
                </span>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}
