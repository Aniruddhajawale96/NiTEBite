import React, { useState, useEffect, useRef } from 'react'
import './Home.css'

/* ─── 1. HERO (hs-* classes) ─────────────────────────────────────── */
const TICKER = ['CLASSIC MAGGI','CHEESE MAGGI','SPICY MAGGI','LOADED FRIES','PERI PERI FRIES','COLD DRINKS']

function TickerGroup({ items }) {
  return (
    <div className="hs__group" aria-hidden="true">
      {items.map((t, i) => (
        <React.Fragment key={i}>
          <span className="hs__item">{t}</span>
          <span className="hs__star">★</span>
        </React.Fragment>
      ))}
    </div>
  )
}

function Hero() {
  const titleRef = useRef(null)

  /* Fluid-fit headline: scale font-size so words exactly fill container */
  useEffect(() => {
    const el = titleRef.current
    if (!el) return
    const fit = () => {
      const W = el.offsetWidth
      const hPad = 64
      const available = W - hPad
      if (available <= 0) return
      el.style.fontSize = '100px'
      const spans = Array.from(el.querySelectorAll('span'))
      const naturalTotal = spans.reduce((sum, s) => sum + s.offsetWidth, 0)
      if (!naturalTotal) return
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
    <section className="hs" aria-label="Hero">
      <div className="hs__grain" aria-hidden="true" />
      <div className="hs__inner">
        <h1 className="hs__title" ref={titleRef}>
          <span style={{ color: 'var(--ink)' }}>TWIRLED.</span>
          <span style={{ color: 'var(--red)' }}>LOADED.</span>
          <span style={{ color: 'var(--ink)' }}>SERVED.</span>
        </h1>
        <div className="hs__stage">
          <div className="hs__copy">
            <p>Hot Maggi, crispy fries, bold flavors. No shortcuts.</p>
            <div className="hs__btns">
              <a className="hs__btn hs__btn--red" href="/menu">ORDER NOW</a>
              <a className="hs__btn hs__btn--ghost" href="/menu">VIEW MENU</a>
            </div>
          </div>
          <div className="hs__art">
            <img
              className="hs__burger"
              src="/assets/maggie.png"
              alt="A red bowl of Nitebite Maggi with a fork lifting noodles high"
              fetchpriority="high"
            />
            {/* Stickers */}
            <div className="hs__sticker hs__s1">
              <div className="hs__pop"><div className="hs__float">
                <img src="/assets/sticker-number-one-transparent.png" alt="#1 bestseller" draggable="false" />
              </div></div>
            </div>
            <div className="hs__sticker hs__s2">
              <div className="hs__pop"><div className="hs__float">
                <img src="/assets/sticker-new-transparent.png" alt="New" draggable="false" />
              </div></div>
            </div>
            <div className="hs__sticker hs__s3">
              <div className="hs__pop"><div className="hs__float">
                <img src="/assets/sticker-hot.png" alt="Hot" draggable="false" />
              </div></div>
            </div>
          </div>
        </div>
      </div>
      <div className="hs__ticker" role="marquee" aria-label={TICKER.join(', ')}>
        <div className="hs__track">
          <TickerGroup items={TICKER} />
          <TickerGroup items={TICKER} />
        </div>
      </div>
    </section>
  )
}

/* ─── 2. MANIFESTO (ms-* classes) ───────────────────────────────── */
const MARQUEE_WORDS = ['MASALA MAGGI','CHEESY BOWLS','CRISPY FRIES','COLD DRINKS','SNACKS']
const BADGES = [
  { label: 'MAGGI',  bg: '#da0711', fg: '#faf3e6', cls: 'ms__st--maggi',  r: '-10deg', l: '-21%', t: '-24%', fd: '4.4s', fdl: '0s' },
  { label: 'CHEESY', bg: '#ffd21f', fg: '#111',    cls: 'ms__st--cheesy', r:  '8deg',  l: '104%', t: '-10%', fd: '5.1s', fdl: '-0.9s' },
  { label: 'FRIES',  bg: '#ffd21f', fg: '#111',    cls: 'ms__st--fries',  r:  '7deg',  l: '-17%', t:  '60%', fd: '5.8s', fdl: '-1.8s' },
  { label: 'SPICY',  bg: '#111',    fg: '#faf3e6', cls: 'ms__st--spicy',  r: '-9deg',  l: '106%', t:  '68%', fd: '4.4s', fdl: '-2.7s' },
]

function Blob({ label, bg, fg }) {
  return (
    <div className="ms__blob">
      <svg viewBox="0 0 120 80">
        <g>
          <ellipse cx="60" cy="40" rx="57" ry="37" fill="#f4ebd0" />
          <ellipse cx="60" cy="40" rx="51.5" ry="31.5" fill={bg} />
        </g>
        <path d="M30 57 C48 53 70 51 93 50" stroke={fg} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d="M38 62.5 C54 59.5 70 58 86 57.5" stroke={fg} strokeWidth="2" strokeLinecap="round" fill="none" opacity=".9" />
      </svg>
      <span style={{ color: fg }}>{label}</span>
    </div>
  )
}

function Manifesto() {
  const sectionRef = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true) }, { threshold: 0.2 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <section className={`ms ms--sides ms--badge${visible ? ' is-in' : ''}`} ref={sectionRef} aria-label="Our manifesto">
      {/* Scrolling marquee */}
      <div className="ms__marquee" aria-label={MARQUEE_WORDS.join(', ')}>
        <div className="ms__track" aria-hidden="true">
          {[0,1,2,3].map(i => (
            <span key={i}>
              {MARQUEE_WORDS.map((w, j) => (
                <React.Fragment key={j}>
                  <span className="ms__word">{w}</span>
                  <span className="ms__star" aria-hidden="true">★</span>
                </React.Fragment>
              ))}
            </span>
          ))}
        </div>
      </div>

      {/* Quote + floating badges */}
      <div className="ms__wrap">
        <div className="ms__stk" aria-hidden="true">
          {BADGES.map(b => (
            <div key={b.label} className={`ms__st ${b.cls}`}
              style={{ left: b.l, top: b.t, '--r': b.r, '--d': '0.15s', '--fd': b.fd, '--fdl': b.fdl }}>
              <div className="ms__pop"><div className="ms__float">
                <Blob label={b.label} bg={b.bg} fg={b.fg} />
              </div></div>
            </div>
          ))}
        </div>
        <p className="ms__quote">
          "WE KEEP IT SIMPLE: HOT, CURLY MAGGI, GOLDEN CRISPY FRIES AND ALL THE
          TOPPINGS YOU CRAVE. CLASSIC COMFORT OR EXTRA HEAT. NO FUSS, NO
          SHORTCUTS. JUST THE FOOD YOU WANT, ONE MORE BITE."
        </p>
      </div>

      <div className="ms__cta">
        <a href="/our-story">
          <span>READ OUR STORY</span>
          <svg width="24" height="24" viewBox="0 0 38 38" fill="none" aria-hidden="true">
            <path d="M19.55 10.31l-.75.75a1.27 1.27 0 0 0 0 1.81l4.84 4.87H8.26C7.56 17.74 7 18.24 7 18.94V20c0 .7.56 1.33 1.26 1.33H23.7l-4.9 4.86a1.24 1.24 0 0 0 0 1.75l.75.75c.49.49 1.29.49 1.78 0l8.3-8.3c.24-.24.37-.56.37-.9 0-.34-.13-.65-.37-.89l-8.3-8.3a1.26 1.26 0 0 0-1.78 0z" fill="currentColor" />
          </svg>
        </a>
      </div>
    </section>
  )
}

/* ─── 3. RECEIPT STORY (rs-* classes) ──────────────────────────── */
const PHOTOS = [
  { src: '/assets/reference/friends-sharing.png',      alt: 'Friends sharing a meal', caption: 'good food, great company' },
  { src: '/assets/reference/maggi-fries.png',          alt: 'Maggi and crispy fries',  caption: 'extra cheese, please' },
  { src: '/assets/reference/classic-masala-maggi.png', alt: 'Cheese-loaded fries',     caption: 'loaded with the good stuff' },
]
const RECEIPT_LINES = [
  { qty: '1x', label: 'GOOD FOOD',       mark: '✓' },
  { qty: '1x', label: 'BOLD FLAVORS',    mark: '✓' },
  { qty: '1x', label: 'PEOPLE YOU LOVE', mark: '✓' },
  { qty: '0x', label: 'SHORTCUTS',       mark: '—', zero: true },
]

function Barcode({ seed }) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = ((h * 31) + seed.charCodeAt(i)) >>> 0
  const bars = []
  let x = 0, hh = h
  for (let i = 0; x < 300; i++) {
    hh = ((hh * 1103515245) + 12345) >>> 0
    const w = 1 + ((hh >> 8) % 4)
    const gap = 1 + ((hh >> 16) % 3)
    bars.push(<rect key={i} x={x} y={0} width={w} height={46} fill="#1b1b1b" />)
    x += w + gap
  }
  return <svg className="rs__barcode" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true">{bars}</svg>
}

function ReceiptStory() {
  const [order, setOrder] = useState([0, 1, 2])
  const [printPct, setPrintPct] = useState(0)
  const [now, setNow] = useState(null)
  const rootRef = useRef(null)
  const receiptRef = useRef(null)
  const [receiptH, setReceiptH] = useState(0)

  useEffect(() => {
    setNow(new Date())
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    const el = receiptRef.current
    if (!el) return
    const measure = () => setReceiptH(el.offsetHeight)
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(el)
    return () => ro?.disconnect()
  }, [])

  /* Scroll-driven print animation */
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) { setPrintPct(1); return }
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
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const shuffle = () => setOrder(o => [...o.slice(1), o[0]])
  const goTo = (idx) => setOrder(o => [idx, ...o.filter(x => x !== idx)])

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
    <section className="rs" ref={rootRef} aria-label="Made to be shared">
      <div className="rs__grid">
        {/* Polaroid stack */}
        <div className="rs__stackCol">
          <button type="button" className="rs__stack" aria-label="Show next photo" onClick={shuffle}>
            <span className="rs__tape rs__tape--a" />
            <span className="rs__tape rs__tape--b" />
            {PHOTOS.map((ph, idx) => {
              const pos = order.indexOf(idx)
              return (
                <figure key={idx} className="rs__pol" data-pos={pos} style={{ margin: 0 }}>
                  <img src={ph.src} alt={ph.alt} loading="lazy" draggable="false" />
                  {ph.caption && <figcaption>{ph.caption}</figcaption>}
                </figure>
              )
            })}
          </button>
          <div className="rs__under">
            <button type="button" className="rs__hint" onClick={shuffle}>click for more ↻</button>
            <div className="rs__dots">
              {PHOTOS.map((_, i) => (
                <button key={i} type="button" aria-label={`Show photo ${i + 1}`}
                  className={order[0] === i ? 'on' : ''}
                  onClick={() => goTo(i)} />
              ))}
            </div>
          </div>
        </div>

        {/* Right side: title + printer + body + actions */}
        <div className="rs__side">
          <h2 className="rs__title">MADE TO BE <em>SHARED</em></h2>

          <div className="rs__printer">
            <div className="rs__slot" aria-hidden="true" />
            <div className="rs__clip" style={{ height: clipH === undefined ? 'auto' : `${clipH}px` }}>
              <div ref={receiptRef} className="rs__receipt"
                role="img" aria-label="Nitebite receipt">
                <div className="rs__center rs__store">NIGHTBITE</div>
                <div className="rs__center rs__muted">123 FLAVOR ST · BROOKLYN NY</div>
                <hr className="rs__dash" />
                <div className="rs__meta"><span>{date}</span><span>{time}</span></div>
                <div className="rs__meta"><span>TABLE 07 · SERVER: MIKE</span></div>
                <hr className="rs__dash" />
                {RECEIPT_LINES.map((l, k) => (
                  <div key={k} className={`rs__line${l.zero ? ' is-zero' : ''}`}>
                    <span className="q">{l.qty}</span>
                    <span className="l">{l.label}</span>
                    <span className="m">{l.mark}</span>
                  </div>
                ))}
                <hr className="rs__dash" />
                <div className="rs__total">
                  <span>TOTAL:</span><span>A BRIGHTER DAY</span>
                </div>
                <hr className="rs__dash" />
                <Barcode seed="NITEBITE-A-BRIGHTER-DAY" />
                <div className="rs__center rs__muted">THANK YOU · COME HUNGRY</div>
                <div className={`rs__stamp${printPct > 0.97 ? ' on' : ''}`} aria-hidden="true">PAID</div>
              </div>
            </div>
          </div>

          <p className="rs__body">
            At NIGHTBITE, comfort comes loaded. Hot Maggi, crispy fries, bold
            toppings and a whole lot of love. Pick your bowl, grab your crew and dig in.
          </p>
          <div className="rs__actions">
            <a className="rs__cta" href="/our-story"><span>OUR STORY</span><b aria-hidden="true">→</b></a>
            <button type="button" className="rs__cta rs__reprint" onClick={reprint}>PRINT AGAIN</button>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ─── 4. BESTSELLERS ──────────────────────────────────────────── */
const BESTS = [
  { name: 'Classic Masala Maggi', price: '₹59',  img: '/assets/reference/classic-masala-maggi.png', badge: 'FAVORITE', slug: 'classic-masala-maggi' },
  { name: 'Cheese Maggi',          price: '₹99',  img: '/assets/reference/cheese-maggi.png',          badge: 'FAVORITE', slug: 'cheese-maggi' },
  { name: 'Cheese Loaded Fries',   price: '₹119', img: '/assets/reference/loaded-fries.png',           badge: 'FAVORITE', slug: 'cheese-loaded-fries' },
  { name: 'Peri Peri Fries',       price: '₹99',  img: '/assets/reference/peri-peri-fries.png',        badge: 'FAVORITE', slug: 'peri-peri-fries' },
]

function ProductCard({ name, price, img, badge, slug }) {
  return (
    <a className="nb-product-card" href={`/menu/${slug}`}>
      {badge && <span className="nb-product-card__badge">{badge}</span>}
      <div className="nb-product-card__visual">
        {img ? <img src={img} alt={name} loading="lazy" /> : <div className="nb-product-card__placeholder">ADD IMAGE</div>}
      </div>
      <div className="nb-product-card__copy">
        <h3>{name.toUpperCase()}</h3>
        {price && <p>{price}</p>}
      </div>
    </a>
  )
}

function Bestsellers() {
  return (
    <section className="nb-bestsellers" aria-label="Our bestsellers">
      <div className="nb-bestsellers__header">
        <h2 className="nb-bestsellers__title">OUR BESTSELLERS</h2>
        <a className="nb-btn nb-btn--outline" href="/menu">
          <span>VIEW FULL MENU</span>
          <svg width="22" height="22" viewBox="0 0 38 38" fill="none" aria-hidden="true">
            <path d="M19.55 10.31l-.75.75a1.27 1.27 0 0 0 0 1.81l4.84 4.87H8.26C7.56 17.74 7 18.24 7 18.94V20c0 .7.56 1.33 1.26 1.33H23.7l-4.9 4.86a1.24 1.24 0 0 0 0 1.75l.75.75c.49.49 1.29.49 1.78 0l8.3-8.3c.24-.24.37-.56.37-.9 0-.34-.13-.65-.37-.89l-8.3-8.3a1.26 1.26 0 0 0-1.78 0z" fill="currentColor" />
          </svg>
        </a>
      </div>
      <div className="nb-bestsellers__grid">
        {BESTS.map(b => <ProductCard key={b.slug} {...b} />)}
      </div>
    </section>
  )
}

/* ─── 5. PAGE TILES ──────────────────────────────────────────── */
function PageTiles() {
  return (
    <div className="nb-page-tiles" aria-label="Explore">
      <a className="nb-page-tile" href="/our-story" aria-label="Our Story">
        <img src="/assets/reference/friends-sharing.png" alt="Friends sharing Nitebite food" loading="lazy" />
        <span>OUR STORY</span>
      </a>
      <a className="nb-page-tile" href="/menu" aria-label="Menu">
        <img src="/assets/reference/maggi-fries.png" alt="Bowl of Nitebite Maggi with fries" loading="lazy" />
        <span>MENU</span>
      </a>
    </div>
  )
}

/* ─── HOME PAGE ──────────────────────────────────────────────── */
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
