import React from 'react'
import { createRoot } from 'react-dom/client'
import './styles/site.css'

import Header from './components/Header'
import Footer from './components/Footer'

import Home         from './pages/Home'
import OurStory     from './pages/OurStory'
import FAQ          from './pages/FAQ'
import Instructions from './pages/Instructions'
import Menu         from './pages/Menu'
import Contact      from './pages/Contact'
import Events       from './pages/Events'
import Terms        from './pages/Terms'
import Privacy      from './pages/Privacy'
import NotFound     from './pages/NotFound'

function PendingPage({ title }) {
  return (
    <main className="pending">
      <span className="pending__kicker">COMING SOON</span>
      <h1>{title}</h1>
      <p>This page is under construction. Check back soon.</p>
      <a href="/">← Back to home</a>
    </main>
  )
}

function App() {
  const path = window.location.pathname.replace(/\/$/, '') || '/'
  const isMenu = path === '/menu' || path.startsWith('/menu/')

  let page
  if      (path === '/')              page = <Home />
  else if (path === '/our-story')     page = <OurStory />
  else if (path === '/faq')           page = <FAQ />
  else if (path === '/instructions')  page = <Instructions />
  else if (isMenu)                    page = <Menu />
  else if (path === '/contact')       page = <Contact />
  else if (path === '/events')        page = <Events />
  else if (path === '/terms')         page = <Terms />
  else if (path === '/privacy')       page = <Privacy />
  else if (path === '/design-system') page = <PendingPage title="DESIGN SYSTEM" />
  else                                page = <NotFound />

  return (
    <>
      <Header />
      {page}
      <Footer />
    </>
  )
}

createRoot(document.getElementById('root')).render(<App />)
