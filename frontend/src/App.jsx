import { useState } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/layout/Navbar.jsx'
import Sidebar from './components/layout/Sidebar.jsx'
import Landing from './pages/Landing.jsx'
import BOMAnalysis from './pages/BOMAnalysis.jsx'
import RAGSearch from './pages/RAGSearch.jsx'
import ProductScanner from './pages/ProductScanner.jsx'
import { LanguageProvider } from './contexts/LanguageContext.jsx'

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  enter: { opacity: 1, y: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.2 } },
}

const Wrap = ({ children }) => (
  <motion.div variants={pageVariants} initial="initial" animate="enter" exit="exit">
    {children}
  </motion.div>
)

function AppShell() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const isLanding = location.pathname === '/'

  return (
    <div className="min-h-screen bg-[#eef7f2] font-sans">
      <Navbar onSidebarToggle={() => setSidebarOpen(o => !o)} />
      <div className="flex pt-16">
        {!isLanding && (
          <div className="hidden lg:block flex-shrink-0">
            <Sidebar open={sidebarOpen} onToggle={() => setSidebarOpen(o => !o)} />
          </div>
        )}
        <main
          className={`flex-1 min-w-0 transition-all duration-300 ${
            !isLanding && sidebarOpen ? 'lg:pl-60' : ''
          }`}
        >
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route path="/" element={<Wrap><Landing /></Wrap>} />
              <Route path="/analyze" element={<Wrap><BOMAnalysis /></Wrap>} />
              <Route path="/material" element={<Wrap><RAGSearch /></Wrap>} />
              <Route path="/scan" element={<Wrap><ProductScanner /></Wrap>} />
            </Routes>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </LanguageProvider>
  )
}
