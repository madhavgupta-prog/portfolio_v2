import { useEffect } from 'react'
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom'
import { Navbar } from './components/layout/Navbar'
import { Footer } from './components/layout/Footer'
import { ScrollToTop } from './components/layout/ScrollToTop'
import { AudioToggle } from './components/layout/AudioToggle'
import { SmoothScrollProvider } from './components/layout/SmoothScrollProvider'
import { IntroProvider } from './context/IntroContext'
import { Preloader } from './components/preloader/Preloader'
import Home from './routes/Home'
import ProjectDetail from './routes/ProjectDetail'

function ScrollManager() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <IntroProvider>
        <SmoothScrollProvider>
        <ScrollManager />
        <a
          href="#home"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-pill focus:bg-brand-green focus:px-4 focus:py-2 focus:text-bg"
        >
          Skip to content
        </a>
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/projects/:slug" element={<ProjectDetail />} />
        </Routes>
        <Footer />
        <ScrollToTop />
        <AudioToggle />
        <Preloader />
      </SmoothScrollProvider>
      </IntroProvider>
    </BrowserRouter>
  )
}
