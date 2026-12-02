import React, { useState, useEffect, useRef } from 'react'
import { ActionButton, ProductCard } from '../components/ui/ReferenceComponents'
import '../styles/home.css'

const A = '/assets/'
const REF = A + 'reference/'

/* ─── Ticker ───────────────────────────────────────────────────── */
const TICKER_ITEMS = [
  'CLASSIC MAGGI', 'CHEESE MAGGI', 'SPICY MAGGI',
  'LOADED FRIES', 'PERI PERI FRIES', 'SCHEZWAN MAGGI',
]
function TickerGroup({ items }) {
  return (
    <div className="hero__ticker-group" aria-hidden="true">
      {items.map((t, i) => (
        <React.Fragment key={i}>
          <span className="hero__ticker-item">{t}</span>
          <span className="hero__ticker-star">★</span>
        </React.Fragment>
      ))}
    </div>
  )
}

/* ─── Hero ─────────────────────────────────────────────────────── */
function Hero() {
  const headlineRef = useRef(null)

  // Fit headline: measure the natural text width of each word at a probe size,
  // sum them, then scale so the total (+ gaps) fills the container.
  useEffect(() => {
    const el = headlineRef.current
    if (!el) return
    const fit = () => {
      const W = el.offsetWidth
      const hPad = 64 // 32px × 2
      const available = W - hPad
      if (available <= 0) return

      // Measure each word's natural width at 100px probe size
      el.style.fontSize = '100px'
      const spans = Array.from(el.children)
      const naturalTotal = spans.reduce((sum, s) => sum + s.offsetWidth, 0)
      if (!naturalTotal) return

      // Scale so words fill available width (space-between handles the gaps)
      const size = Math.max(16, Math.floor((100 * available) / naturalTotal))
      el.style.fontSize = size + 'px'
      el.classList.add('is-fit')
    }

    fit()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null
    ro?.observe(el)
    document.fonts?.ready?.then(fit)
    return () => ro?.disconnect()
  }, [])

  return (
    <section className="hero" aria-label="Hero">

      {/* Full-bleed headline */}
      <h1 className="hero__headline" ref={headlineRef}>
        <span>TWIRLED.</span>
        <em>LOADED.</em>
        <span>SERVED.</span>
      </h1>

      {/* Stage: food art cluster right, copy bottom-left */}
      <div className="hero__stage">

        {/* Food art: maggi (large, left of art group) + fries (right) */}
        <div className="hero__art">
          {/* Stickers */}
          <div className="hero__sticker hero__sticker--one" aria-hidden="true">
            <img src={A + 'sticker-number-one-transparent.png'} alt="" draggable="false" />
          </div>
          <div className="hero__sticker hero__sticker--new" aria-hidden="true">
            <img src={A + 'sticker-new-transparent.png'} alt="" draggable="false" />
          </div>
          <div className="hero__sticker hero__sticker--hot" aria-hidden="true">
            <img src={A + 'sticker-hot.png'} alt="" draggable="false" />
          </div>

          {/* Fries — right side, z-index above maggi */}
          <img
            className="hero__fries"
            src={A + 'fries.webp'}
            alt=""
            aria-hidden="true"
            draggable="false"
          />

          {/* Maggi — dominant center-left, fork bleeds into headline */}
          <img
            className="hero__maggi"
            src={A + 'maggie.png'}
            alt="A red bowl of Nitebite Maggi with a fork lifting noodles high"
            fetchpriority="high"
          />
        </div>

        {/* Copy: subtitle + CTAs, bottom-left */}
        <div className="hero__copy">
          <p className="hero__subtitle">
            Hot Maggi, crispy fries, bold flavors. No shortcuts.
          </p>
          <div className="hero__btns">
            <ActionButton href="/menu" variant="hero">ORDER NOW</ActionButton>
            <ActionButton href="/menu" variant="hero-outline">VIEW MENU</ActionButton>
          </div>
        </div>

      </div>

      {/* Red scrolling ticker */}
      <div className="hero__ticker" role="marquee" aria-label={TICKER_ITEMS.join(', ')}>
        <div className="hero__ticker-track">
          <TickerGroup items={TICKER_ITEMS} />
          <TickerGroup items={TICKER_ITEMS} />
        </div>
      </div>

    </section>
  )
}

/* ─── Manifesto (marquee + quote + badge stickers) ─────────────── */
const MARQUEE_WORDS = ['MASALA MAGGI', 'CHEESY', 'SPICY MAGGI', 'CRISPY FRIES', 'BOLD FLAVORS']
const BADGES = [
  { label: 'MAGGI',  bg: '#DA0711', fg: '#FAF3E6', cls: 'manifesto__badge--maggi'  },
  { label: 'FRIES',  bg: '#FFCA3A', fg: '#111111', cls: 'manifesto__badge--fries'  },
  { label: 'CHEESY', bg: '#FFCA3A', fg: '#111111', cls: 'manifesto__badge--cheesy' },
  { label: 'SPICY',  bg: '#111111', fg: '#FAF3E6', cls: 'manifesto__badge--spicy'  },
]

function MarqueeGroup({ items }) {
  return (
    <span aria-hidden="true">
      {items.map((w, i) => (
        <React.Fragment key={i}>
          <span className="manifesto__marquee-word">{w}</span>
          <span className="manifesto__marquee-star">★</span>
        </React.Fragment>
      ))}
    </span>
  )
}

function Manifesto() {
  return (
    <section className="manifesto" aria-label="Our manifesto">
      {/* giant scrolling line */}
      <div className="manifesto__marquee" aria-label={MARQUEE_WORDS.join(', ')}>
        <div className="manifesto__marquee-track">
          <MarqueeGroup items={MARQUEE_WORDS} />
          <MarqueeGroup items={MARQUEE_WORDS} />
          <MarqueeGroup items={MARQUEE_WORDS} />
          <MarqueeGroup items={MARQUEE_WORDS} />
        </div>
      </div>

      {/* centered quote with floating oval badges */}
      <div className="manifesto__body">
        <div className="manifesto__stickers" aria-hidden="true">
          {BADGES.map(b => (
            <div key={b.label} className={`manifesto__badge ${b.cls}`} aria-hidden="true">
              <div
                className="manifesto__badge-inner"
                style={{ background: b.bg, color: b.fg }}
              >
                {b.label}
              </div>
            </div>
          ))}
        </div>

        <p className="manifesto__quote">
          "WE KEEP IT SIMPLE: HOT, CURLY MAGGI, GOLDEN CRISPY FRIES AND ALL THE
          TOPPINGS YOU CRAVE. CLASSIC COMFORT OR EXTRA HEAT. NO FUSS, NO
          SHORTCUTS. JUST THE FOOD YOU WANT, ONE MORE BITE."
        </p>
      </div>

      <div className="manifesto__cta">
        <ActionButton href="/our-story" variant="outline">READ OUR STORY</ActionButton>
      </div>
    </section>
  )
}

/* ─── Barcode SVG ───────────────────────────────────────────────── */
function Barcode({ seed }) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = ((h * 31) + seed.charCodeAt(i)) >>> 0
  const bars = []
  let x = 0
  let hh = h
  for (let i = 0; x < 300; i++) {
    hh = ((hh * 1103515245) + 12345) >>> 0
    const w = 1 + ((hh >> 8) % 4)
    const gap = 1 + ((hh >> 16) % 3)
    bars.push(<rect key={i} x={x} y={0} width={w} height={42} fill="#1b1b1b" />)
    x += w + gap
  }
  return (
    <svg
      className="receipt-story__receipt-barcode"
      viewBox="0 0 300 42"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      {bars}
    </svg>
  )
}

/* ─── Receipt Story ─────────────────────────────────────────────── */
const RECEIPT_LINES = [
  { qty: '1x', label: 'GOOD FOOD',      mark: '✓' },
  { qty: '1x', label: 'BOLD FLAVORS',   mark: '✓' },
  { qty: '5x', label: 'PEOPLE YOU LOVE',mark: '✓' },
  { qty: '0x', label: 'SHORTCUTS',      mark: '—' },
]
const STACK_PHOTOS = [
  { src: REF + 'friends-sharing.png',    alt: 'Friends sharing a meal',           caption: 'GOOD FOOD, GREAT COMPANY' },
  { src: REF + 'maggi-fries.png',        alt: 'Maggi and crispy fries close-up',  caption: 'MADE TO BE SHARED'        },
  { src: REF + 'classic-masala-maggi.png', alt: 'Classic Masala Maggi bowl',      caption: 'ONE MORE BITE'            },
]

function ReceiptStory() {
  const [order, setOrder] = useState([0, 1, 2])
  const [printPct, setPrintPct] = useState(0)
  const [now, setNow] = useState(null)
  const rootRef = useRef(null)
  const receiptRef = useRef(null)
  const [receiptH, setReceiptH] = useState(0)

  // Live clock on receipt
  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])

  // Measure receipt height
  useEffect(() => {
    const el = receiptRef.current
    if (!el) return
    const measure = () => setReceiptH(el.offsetHeight)
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [])

  // Scroll-driven print animation
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setPrintPct(1)
      return
    }
    let raf = 0
    const update = () => {
      raf = 0
      const r = root.getBoundingClientRect()
      const vh = window.innerHeight
      const v = (vh * 0.9 - r.top) / (vh * 0.55)
      setPrintPct(Math.max(0, Math.min(1, v)))
    }
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const shuffle = () => setOrder(o => [...o.slice(1), o[0]])
  const goTo = (idx) => {
    if (order[0] === idx) return
    setOrder(o => [idx, ...o.filter(x => x !== idx)])
  }

  const reprint = () => {
    setPrintPct(0)
    const start = performance.now()
    const step = (t) => {
      const v = Math.min(1, (t - start) / 1600)
      setPrintPct(1 - Math.pow(1 - v, 3))
      if (v < 1) requestAnimationFrame(step)
    }
    setTimeout(() => requestAnimationFrame(step), 250)
  }

  const clipH = receiptH ? Math.round(receiptH * printPct + 26 * printPct) : (printPct >= 1 ? undefined : 0)
  const date = now ? now.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : '--/--/----'
  const time = now ? now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'

  return (
    <section className="receipt-story" ref={rootRef} aria-label="Made to be shared">
      <div className="receipt-story__grid">

        {/* ── left: polaroid stack ── */}
        <div className="receipt-story__stack-col">
          <button
            type="button"
            className="receipt-story__stack"
            aria-label="Show next photo"
            onClick={shuffle}
          >
            <span className="receipt-story__tape receipt-story__tape--a" aria-hidden="true" />
            <span className="receipt-story__tape receipt-story__tape--b" aria-hidden="true" />
            {STACK_PHOTOS.map((ph, idx) => {
              const pos = order.indexOf(idx)
              if (pos < 0) return null
              return (
                <figure
                  key={idx}
                  className="receipt-story__pol"
                  data-pos={pos}
                  style={{ margin: 0 }}
                >
                  <img src={ph.src} alt={ph.alt} loading="lazy" draggable="false" />
                  {ph.caption && <figcaption>{ph.caption}</figcaption>}
                </figure>
              )
            })}
          </button>

          <div className="receipt-story__controls">
            <button type="button" className="receipt-story__hint" onClick={shuffle}>
              click for more ↻
            </button>
            <div className="receipt-story__dots">
              {STACK_PHOTOS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={order[0] === i}
                  className={order[0] === i ? 'is-active' : ''}
                  onClick={() => goTo(i)}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── right: title + printer + body + actions ── */}
        <div className="receipt-story__side">
          <h2 className="receipt-story__title">
            MADE TO BE <em>SHARED</em>
          </h2>

          {/* receipt printer */}
          <div className="receipt-story__printer" aria-label="Nitebite receipt">
            <div className="receipt-story__slot" aria-hidden="true" />
            <div
              className="receipt-story__clip"
              style={{ height: clipH === undefined ? 'auto' : `${clipH}px` }}
            >
              <div
                ref={receiptRef}
                className="receipt-story__receipt"
                style={clipH === undefined ? { position: 'relative' } : undefined}
                role="img"
                aria-label="Nitebite receipt: Good Food, Bold Flavors, People You Love. Total: A Brighter Day."
              >
                <div className="receipt-story__receipt-center receipt-story__receipt-store">NITEBITE</div>
                <div className="receipt-story__receipt-center receipt-story__receipt-muted">123 FLAVOR ST · BROOKLYN NY</div>
                <hr className="receipt-story__receipt-dash" />
                <div className="receipt-story__receipt-meta">
                  <span>{date}</span>
                  <span>{time}</span>
                </div>
                <div className="receipt-story__receipt-meta">
                  <span>TABLE 07 · SERVER: MIKE</span>
                </div>
                <hr className="receipt-story__receipt-dash" />
                {RECEIPT_LINES.map((l, k) => (
                  <div
                    key={k}
                    className={`receipt-story__receipt-line${l.qty.startsWith('0') ? ' is-zero' : ''}`}
                  >
                    <span className="q">{l.qty}</span>
                    <span className="l">{l.label}</span>
                    <span className="m">{l.mark}</span>
                  </div>
                ))}
                <hr className="receipt-story__receipt-dash" />
                <div className="receipt-story__receipt-total">
                  <span>TOTAL:</span>
                  <span>A BRIGHTER DAY</span>
                </div>
                <hr className="receipt-story__receipt-dash" />
                <Barcode seed="NITEBITE-A-BRIGHTER-DAY" />
                <div className="receipt-story__receipt-center receipt-story__receipt-muted">THANK YOU · COME HUNGRY</div>
                <div className={`receipt-story__receipt-stamp${printPct > 0.97 ? ' is-visible' : ''}`} aria-hidden="true">
                  PAID
                </div>
              </div>
            </div>
          </div>

          <p className="receipt-story__body">
            At Nitebite, comfort comes loaded. Hot Maggi, crispy fries, bold
            toppings and a whole lot of love. Pick your bowl, grab your crew
            and dig in.
          </p>

          <div className="receipt-story__actions">
            <a className="receipt-story__cta" href="/our-story">
              <span>OUR STORY</span>
              <b aria-hidden="true">→</b>
            </a>
            <button type="button" className="receipt-story__cta receipt-story__reprint" onClick={reprint}>
              PRINT AGAIN
            </button>
          </div>
        </div>

      </div>
    </section>
  )
}

/* ─── Bestsellers ───────────────────────────────────────────────── */
const BESTSELLERS = [
  { name: 'CLASSIC MASALA MAGGI', price: '₹99',  image: REF + 'classic-masala-maggi.png', badge: 'FAVOURITE' },
  { name: 'CHEESE MAGGI',          price: '₹99',  image: REF + 'cheese-maggi.png',          badge: 'FAVOURITE' },
  { name: 'CHEESE LOADED FRIES',   price: '₹119', image: REF + 'loaded-fries.png',           badge: 'FAVOURITE' },
  { name: 'PERI PERI FRIES',       price: '₹99',  image: REF + 'peri-peri-fries.png',        badge: 'FAVOURITE' },
]

function Bestsellers() {
  return (
    <section className="bestsellers" aria-label="Our bestsellers">
      <div className="bestsellers__header">
        <h2 className="bestsellers__title">OUR BESTSELLERS</h2>
        <ActionButton href="/menu" variant="outline">VIEW FULL MENU</ActionButton>
      </div>
      <div className="bestsellers__grid">
        {BESTSELLERS.map(item => (
          <ProductCard
            key={item.name}
            name={item.name}
            price={item.price}
            image={item.image}
            badge={item.badge}
            href="/menu"
          />
        ))}
      </div>
    </section>
  )
}

/* ─── Page Tiles ────────────────────────────────────────────────── */
function PageTiles() {
  return (
    <div className="page-tiles" aria-label="Explore">
      <a className="page-tile" href="/our-story" aria-label="Our Story">
        <img src={REF + 'friends-sharing.png'} alt="Friends sharing Nitebite food" loading="lazy" />
        <span className="page-tile__label">OUR STORY</span>
      </a>
      <a className="page-tile" href="/menu" aria-label="Menu">
        <img src={REF + 'maggi-fries.png'} alt="Bowl of Nitebite Maggi with fries" loading="lazy" />
        <span className="page-tile__label">MENU</span>
      </a>
    </div>
  )
}

/* ─── Home ──────────────────────────────────────────────────────── */
export default function Home() {
  return (
    <>
      <Hero />
      <Manifesto />
      <ReceiptStory />
      <Bestsellers />
      <PageTiles />
    </>
  )
}
