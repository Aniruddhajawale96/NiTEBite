import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import 'virtual:tailwind.css'

import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import Header from './components/Header'
import Footer from './components/Footer'
import { FloatingCartBar } from './components/ui/ReactiveCartUI'

import Home from './pages/Home'
import OurStory from './pages/OurStory'
import FAQ from './pages/FAQ'
import Instructions from './pages/Instructions'
import Menu from './pages/Menu'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Contact from './pages/Contact'
import Events from './pages/Events'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import Login from './pages/Login'
import QrLogin from './pages/QrLogin'
import Profile from './pages/Profile'
import NotFound from './pages/NotFound'
import { subscribe, navigate, syncPathFromUrl } from './lib/router'

function PendingPage({ title }: { title: string }) {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center gap-5 px-8 py-[clamp(64px,8vw,112px)] text-center">
      <span className="font-body text-[14px] font-bold leading-none tracking-[0.1em] text-star uppercase">
        COMING SOON
      </span>
      <h1 className="m-0 font-brand text-[clamp(40px,6vw,80px)] font-normal leading-none tracking-[-0.04em] uppercase">
        {title}
      </h1>
      <p className="m-0 max-w-[480px] text-[18px] text-muted">
        This page is under construction. Check back soon.
      </p>
      <a
        href="/"
        className="inline-flex min-h-[52px] items-center gap-[10px] rounded-full border-2 border-nb-red px-[26px] font-body text-[17px] font-semibold leading-none text-ink no-underline transition-colors duration-200 hover:bg-nb-red hover:text-cream"
      >
        ← Back to home
      </a>
    </main>
  )
}

function App() {
  const [path, setPath] = useState(() => {
    syncPathFromUrl()
    return window.location.pathname.replace(/\/$/, '') || '/'
  })

  useEffect(() => {
    const unsubscribe = subscribe(setPath)

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const anchor = (e.target as Element | null)?.closest?.('a')
      if (!anchor) return
      if (anchor.target && anchor.target !== '_self') return
      if (anchor.hasAttribute('download')) return

      const rawHref = anchor.getAttribute('href')
      if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) return

      let url: URL
      try {
        url = new URL(anchor.href, window.location.origin)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return

      e.preventDefault()
      navigate(url.pathname.replace(/\/$/, '') || '/')

      if (url.hash) {
        const targetId = url.hash.slice(1)
        setTimeout(() => {
          const el = document.getElementById(targetId) || document.getElementById('menu-' + targetId)
          if (el) {
            const top = el.getBoundingClientRect().top + window.scrollY - 96
            window.scrollTo({ top, behavior: 'smooth' })
          }
        }, 60)
      } else {
        window.scrollTo({ top: 0, behavior: 'auto' })
      }
    }

    const onPopstate = () => {
      syncPathFromUrl()
      setPath(window.location.pathname.replace(/\/$/, '') || '/')
    }

    window.addEventListener('popstate', onPopstate)
    document.addEventListener('click', onClick)
    return () => {
      unsubscribe()
      window.removeEventListener('popstate', onPopstate)
      document.removeEventListener('click', onClick)
    }
  }, [])

  const isMenu = path === '/menu' || path.startsWith('/menu/')
  const menuSlug = path.startsWith('/menu/') ? path.slice('/menu/'.length) : null

  let page: React.ReactNode
  if (path === '/') page = <Home />
  else if (path === '/login') page = <Login />
  else if (path === '/qr-login') page = <QrLogin />
  else if (path === '/profile') page = <Profile />
  else if (path === '/our-story') page = <OurStory />
  else if (path === '/faq') page = <FAQ />
  else if (path === '/instructions') page = <Instructions />
  else if (isMenu) page = <Menu initialSlug={menuSlug} />
  else if (path === '/cart') page = <Cart />
  else if (path === '/checkout') page = <Checkout />
  else if (path === '/contact') page = <Contact />
  else if (path === '/events') page = <Events />
  else if (path === '/terms') page = <Terms />
  else if (path === '/privacy') page = <Privacy />
  else if (path === '/design-system') page = <PendingPage title="DESIGN SYSTEM" />
  else page = <NotFound />

  return (
    <AuthProvider>
      <CartProvider>
        <Header currentPath={path} />
        {page}
        <FloatingCartBar currentPath={path} />
        <Footer />
      </CartProvider>
    </AuthProvider>
  )
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />)
