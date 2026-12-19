import React, { useEffect, useRef, useState } from 'react'
import { BESTSELLERS, toPriceInt } from '../data/menu'
import { formatINR } from '../lib/api'
import { useMenu } from '../hooks/useMenu'
import { ProductCard } from '../components/ui/ReferenceComponents'
import { AddToCartControl, ProductModal, type CartableItem } from '../components/ui/ReactiveCartUI'

function useInView(threshold = 0.15): [React.RefObject<HTMLDivElement>, boolean] {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return [ref, visible]
}

const TICKER = ['CLASSIC MAGGI', 'CHEESE MAGGI', 'SPICY MAGGI', 'LOADED FRIES', 'PERI PERI FRIES', 'COLD DRINKS']

function TickerGroup({ items }: { items: string[] }) {
  return (
    <div className="flex items-center" aria-hidden="true">
      {items.map((t, i) => (
        <React.Fragment key={i}>
          <span className="px-8 font-display text-[clamp(26px,3.2cqw,52px)] leading-none whitespace-nowrap uppercase @max-[480px]:px-[18px]">
            {t}
          </span>
          <span className="text-[clamp(22px,2.4cqw,38px)] leading-none text-star">★</span>
        </React.Fragment>
      ))}
    </div>
  )
}

function Hero() {
  const heroRef = useRef<HTMLElement | null>(null)
  const titleRef = useRef<HTMLHeadingElement | null>(null)
  const [isFit, setIsFit] = useState(false)
  const [activeSticker, setActiveSticker] = useState<string | null>(null)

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
      setIsFit(true)
    }
    fit()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null
    ro?.observe(el)
    void document.fonts?.ready?.then(fit)
    return () => ro?.disconnect()
  }, [])

  useEffect(() => {
    const root = heroRef.current
    if (!root || typeof window === 'undefined') return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia?.('(hover: none)').matches) return

    const layers = Array.from(root.querySelectorAll<HTMLElement>('[data-depth]'))
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let raf = 0

    const tick = () => {
      x += (tx - x) * 0.08
      y += (ty - y) * 0.08
      for (const el of layers) {
        const d = parseFloat(el.dataset.depth || '0')
        el.style.transform = `translate3d(${(x * d).toFixed(2)}px, ${(y * d).toFixed(2)}px, 0)`
      }
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(tick) : 0
    }

    const onMove = (e: MouseEvent) => {
      tx = (e.clientX / window.innerWidth) * 2 - 1
      ty = (e.clientY / window.innerHeight) * 2 - 1
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const onLeave = () => {
      tx = 0
      ty = 0
      if (!raf) raf = requestAnimationFrame(tick)
    }

    window.addEventListener('mousemove', onMove, { passive: true })
    root.addEventListener('mouseleave', onLeave)
    return () => {
      window.removeEventListener('mousemove', onMove)
      root.removeEventListener('mouseleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const triggerStickerPop = (id: string) => {
    setActiveSticker(id)
    setTimeout(() => setActiveSticker((prev) => (prev === id ? null : prev)), 420)
  }

  const heroBtnBase =
    'inline-flex min-h-[58px] cursor-pointer items-center justify-center gap-[10px] rounded-full border-2 border-ink px-[34px] font-body text-[19px] font-semibold whitespace-nowrap no-underline transition-[background-color,color,border-color,transform] duration-[160ms] ease-out active:scale-[0.97] [-webkit-tap-highlight-color:transparent] @max-[480px]:w-full'

  return (
    <section
      ref={heroRef}
      className="@container relative flex w-full flex-col overflow-hidden bg-cream font-body text-ink"
      aria-label="Hero"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[4] h-full w-full opacity-10 mix-blend-multiply"
      >
        <filter id="hs-grain-noise">
          <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#hs-grain-noise)" />
      </svg>

      <div className="relative flex flex-1 flex-col px-8 pt-[max(8px,min(72px,5cqw))] pb-0 @max-[900px]:px-5 @max-[809px]:pt-3">
        <h1
          ref={titleRef}
          className={`relative z-[1] m-0 flex justify-between gap-[0.1em] font-display text-[100px] font-normal leading-[0.84] tracking-normal whitespace-nowrap uppercase @max-[809px]:order-0 @max-[600px]:flex-col @max-[600px]:gap-0 ${
            isFit ? 'visible' : 'invisible'
          }`}
        >
          <span className="inline-block text-ink-pure animate-hs-up motion-reduce:animate-none">TWIRLED.</span>
          <span className="inline-block text-nb-red animate-hs-up [animation-delay:0.08s] motion-reduce:animate-none">LOADED.</span>
          <span className="inline-block text-ink-pure animate-hs-up [animation-delay:0.16s] motion-reduce:animate-none">SERVED.</span>
        </h1>

        <div className="relative flex flex-1 flex-col justify-end @max-[809px]:contents">
          <div className="absolute top-[clamp(20px,2.4cqw,40px)] left-0 z-[5] flex w-[min(28%,390px)] flex-col gap-7 animate-hs-up [animation-delay:0.25s] motion-reduce:animate-none @max-[900px]:relative @max-[900px]:top-auto @max-[900px]:w-auto @max-[900px]:gap-5 @max-[900px]:pt-7 @max-[809px]:order-1 @max-[809px]:pt-5">
            <p className="m-0 text-[clamp(18px,1.7cqw,28px)] font-medium leading-[1.25]">
              Hot Maggi, crispy fries, bold flavors. No shortcuts.
            </p>
            <div className="flex flex-wrap gap-3 @max-[480px]:w-full @max-[480px]:flex-col">
              <a href="/menu" className={`${heroBtnBase} bg-nb-red text-cream hover:bg-ink`}>
                ORDER NOW
              </a>
              <a href="/menu" className={`${heroBtnBase} bg-cream text-ink hover:bg-ink hover:text-cream`}>
                VIEW MENU
              </a>
            </div>
          </div>

          <div className="relative z-[2] -mr-8 mt-2 w-[84%] self-end @max-[900px]:mt-2 @max-[900px]:-mx-5 @max-[900px]:w-auto @max-[900px]:self-stretch @max-[809px]:order-[-1] @max-[809px]:-mx-5 @max-[809px]:mt-0 @max-[809px]:mb-1">
            <div data-depth="7" className="relative z-[2] w-[78%] will-change-transform @max-[900px]:w-[74%] @max-[600px]:w-[78%]">
              <img
                src="/assets/maggie.png"
                alt="A red bowl of Nitebite Maggi with a fork lifting noodles high"
                fetchPriority="high"
                draggable={false}
                className="block h-auto w-full select-none drop-shadow-[0_18px_28px_rgba(0,0,0,0.16)] transition-transform duration-300 ease-out hover:scale-[1.02] animate-hs-burger motion-reduce:animate-none"
              />
            </div>

            <div
              data-depth="13"
              className="absolute right-[1%] bottom-[2%] z-[3] w-[52%] will-change-transform @max-[900px]:right-0 @max-[900px]:bottom-[1%] @max-[900px]:w-[50%] @max-[600px]:w-[52%]"
            >
              <img
                src="/assets/fries.webp"
                alt="A red tray of Nitebite crispy cheese-loaded french fries"
                fetchPriority="high"
                draggable={false}
                className="block h-auto w-full select-none drop-shadow-[0_16px_24px_rgba(0,0,0,0.18)] transition-transform duration-300 ease-out hover:scale-[1.03] animate-hs-burger [animation-delay:0.18s] motion-reduce:animate-none"
              />
            </div>

            <button
              type="button"
              onClick={() => triggerStickerPop('one')}
              aria-label="#1 Bestseller sticker"
              className={`absolute top-[10%] left-[12%] z-[4] w-[clamp(68px,7.2cqw,118px)] cursor-pointer border-0 bg-transparent p-0 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-110 hover:-rotate-6 focus-visible:outline-2 focus-visible:outline-ink @max-[900px]:top-[8%] @max-[900px]:left-[5%] @max-[900px]:w-[18%] @max-[809px]:top-[4%] @max-[809px]:left-[4%] @max-[600px]:w-[22%] ${
                activeSticker === 'one' ? 'scale-125 rotate-12' : ''
              }`}
            >
              <div data-depth="28" className="will-change-transform">
                <div className="animate-hs-pop [animation-delay:0.55s] motion-reduce:animate-none">
                  <div className="animate-hs-float [animation-duration:5.2s] motion-reduce:animate-none">
                    <img
                      src="/assets/sticker-number-one-transparent.png"
                      alt="#1 bestseller"
                      draggable={false}
                      className="block h-auto w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.2)]"
                    />
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => triggerStickerPop('new')}
              aria-label="New fries sticker"
              className={`absolute top-[6%] right-[5%] z-[4] w-[clamp(74px,8cqw,128px)] cursor-pointer border-0 bg-transparent p-0 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-110 hover:rotate-6 focus-visible:outline-2 focus-visible:outline-ink @max-[900px]:top-[4%] @max-[900px]:right-[4%] @max-[900px]:w-[19%] @max-[809px]:top-[2%] @max-[809px]:right-[3%] @max-[600px]:w-[23%] ${
                activeSticker === 'new' ? 'scale-125 -rotate-12' : ''
              }`}
            >
              <div data-depth="34" className="will-change-transform">
                <div className="animate-hs-pop [animation-delay:0.70s] motion-reduce:animate-none">
                  <div className="animate-hs-float [animation-duration:6s] [animation-delay:-2s] motion-reduce:animate-none">
                    <img
                      src="/assets/sticker-new-transparent.png"
                      alt="New"
                      draggable={false}
                      className="block h-auto w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.2)]"
                    />
                  </div>
                </div>
              </div>
            </button>

            <button
              type="button"
              onClick={() => triggerStickerPop('hot')}
              aria-label="Hot sticker"
              className={`absolute top-[46%] right-[2%] z-[4] w-[clamp(64px,6.8cqw,108px)] cursor-pointer border-0 bg-transparent p-0 transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-110 hover:-rotate-6 focus-visible:outline-2 focus-visible:outline-ink @max-[900px]:top-[44%] @max-[900px]:right-[3%] @max-[900px]:w-[16%] @max-[809px]:top-[42%] @max-[809px]:right-[2%] @max-[600px]:w-[20%] ${
                activeSticker === 'hot' ? 'scale-125 rotate-12' : ''
              }`}
            >
              <div data-depth="40" className="will-change-transform">
                <div className="animate-hs-pop [animation-delay:0.85s] motion-reduce:animate-none">
                  <div className="animate-hs-float [animation-duration:4.6s] [animation-delay:-1s] motion-reduce:animate-none">
                    <img
                      src="/assets/sticker-hot.png"
                      alt="Hot"
                      draggable={false}
                      className="block h-auto w-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.2)]"
                    />
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      <div
        className="group relative z-[6] -mt-[2.5cqw] overflow-hidden bg-nb-red py-4 text-cream @max-[900px]:-mt-[5cqw] @max-[900px]:py-[14px] @max-[809px]:mt-8"
        role="marquee"
        aria-label={TICKER.join(', ')}
      >
        <div className="flex w-max animate-hs-marquee group-hover:[animation-play-state:paused] motion-reduce:animate-none">
          <TickerGroup items={TICKER} />
          <TickerGroup items={TICKER} />
        </div>
      </div>
    </section>
  )
}

const MARQUEE_WORDS = ['MASALA MAGGI', 'CHEESY BOWLS', 'CRISPY FRIES', 'COLD DRINKS', 'SNACKS']
const BADGES = [
  { label: 'MAGGI',  href: '/menu#classic-maggi', bg: '#da0711', fg: '#faf3e6', fgClass: 'text-cream', rotate: '-rotate-[10deg]', pos: 'left-[-21%] top-[-24%]', floatClass: '[animation-duration:4.4s] [animation-delay:0s]' },
  { label: 'CHEESY', href: '/menu#cheesy-maggi',  bg: '#ffd21f', fg: '#111',    fgClass: 'text-ink',   rotate: 'rotate-[8deg]',   pos: 'left-[104%] top-[-10%]', floatClass: '[animation-duration:5.1s] [animation-delay:-0.9s]' },
  { label: 'FRIES',  href: '/menu#loaded-fries',  bg: '#ffd21f', fg: '#111',    fgClass: 'text-ink',   rotate: 'rotate-[7deg]',   pos: 'left-[-17%] top-[60%]',  floatClass: '[animation-duration:5.8s] [animation-delay:-1.8s]' },
  { label: 'SPICY',  href: '/menu#spicy-maggi',   bg: '#111',    fg: '#faf3e6', fgClass: 'text-cream', rotate: '-rotate-[9deg]',  pos: 'left-[106%] top-[68%]',  floatClass: '[animation-duration:4.4s] [animation-delay:-2.7s]' },
]

function Blob({
  label,
  bg,
  fg,
  fgClass,
  popped,
}: {
  label: string
  bg: string
  fg: string
  fgClass: string
  popped: boolean
}) {
  return (
    <div
      className={`@container relative block cursor-pointer transition-transform duration-[250ms] ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-[1.14] hover:-rotate-[6deg] active:scale-[0.95] ${
        popped ? 'scale-[1.2] rotate-[8deg]' : ''
      }`}
    >
      <svg viewBox="0 0 120 80" className="block h-auto w-full overflow-visible drop-shadow-[0_8px_12px_rgba(0,0,0,0.14)]">
        <g>
          <ellipse cx="60" cy="40" rx="57" ry="37" fill="#f4ebd0" />
          <ellipse cx="60" cy="40" rx="51.5" ry="31.5" fill={bg} />
        </g>
        <path d="M30 57 C48 53 70 51 93 50" stroke={fg} strokeWidth="3.4" strokeLinecap="round" fill="none" />
        <path d="M38 62.5 C54 59.5 70 58 86 57.5" stroke={fg} strokeWidth="2" strokeLinecap="round" fill="none" opacity=".9" />
      </svg>
      <span
        className={`absolute inset-0 flex -rotate-[6deg] -skew-x-[6deg] items-center justify-center pb-[9%] font-sticker text-[17cqw] font-normal leading-none tracking-[0.01em] ${fgClass}`}
      >
        {label}
      </span>
    </div>
  )
}

function Manifesto() {
  const [sectionRef, visible] = useInView(0.2)
  const [poppedBadge, setPoppedBadge] = useState<string | null>(null)

  return (
    <section
      ref={sectionRef}
      aria-label="Our manifesto"
      className="@container relative w-full overflow-hidden bg-cream pt-[clamp(56px,7cqw,112px)] pb-[clamp(72px,8cqw,128px)] font-body"
    >
      <div className="group mb-[clamp(56px,6cqw,96px)] overflow-hidden whitespace-nowrap" aria-label={MARQUEE_WORDS.join(', ')}>
        <div className="inline-flex items-center animate-ms-scroll group-hover:[animation-play-state:paused] motion-reduce:animate-none" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => (
            <span key={i}>
              {MARQUEE_WORDS.map((w, j) => (
                <React.Fragment key={j}>
                  <span className="px-[0.12em] font-display text-[clamp(84px,13.5cqw,240px)] leading-[0.9] text-ink uppercase transition-colors duration-200 hover:text-nb-red">
                    {w}
                  </span>
                  <span className="inline-block -translate-y-[0.06em] px-[0.18em] text-[clamp(40px,6cqw,110px)] leading-none text-nb-red" aria-hidden="true">
                    ★
                  </span>
                </React.Fragment>
              ))}
            </span>
          ))}
        </div>
      </div>

      <div className="relative mx-auto w-[min(68%,980px)] @max-[1000px]:mx-5 @max-[1000px]:w-auto">
        <div className="pointer-events-none absolute inset-0 @max-[1000px]:static @max-[1000px]:mb-7 @max-[1000px]:flex @max-[1000px]:flex-wrap @max-[1000px]:justify-center @max-[1000px]:gap-x-[10px] @max-[1000px]:gap-y-1">
          {BADGES.map((b) => (
            <a
              key={b.label}
              href={b.href}
              aria-label={`Explore ${b.label} on the menu`}
              onClick={() => setPoppedBadge(b.label)}
              className={`pointer-events-auto absolute z-[3] block w-[clamp(112px,11.4cqw,168px)] no-underline ${b.pos} ${b.rotate} @max-[1000px]:relative @max-[1000px]:top-auto! @max-[1000px]:left-auto! @max-[1000px]:w-[clamp(92px,19cqw,128px)]`}
            >
              <div
                className={`transition-[opacity,transform] delay-[0.15s] duration-[550ms] ease-[cubic-bezier(.34,1.56,.64,1)] ${
                  visible ? 'scale-100 rotate-0 opacity-100' : 'scale-[0.3] -rotate-[20deg] opacity-0'
                }`}
              >
                <div className={`animate-ms-float motion-reduce:animate-none ${b.floatClass}`}>
                  <Blob
                    label={b.label}
                    bg={b.bg}
                    fg={b.fg}
                    fgClass={b.fgClass}
                    popped={poppedBadge === b.label}
                  />
                </div>
              </div>
            </a>
          ))}
        </div>

        <p
          className={`relative z-[2] m-0 text-center font-body text-[clamp(20px,2.15cqw,34px)] font-semibold leading-[1.28] tracking-[0.005em] text-ink uppercase transition-[opacity,transform] duration-[600ms] ease-out @max-[600px]:text-[clamp(18px,5.2cqw,24px)] ${
            visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
          }`}
        >
          "WE KEEP IT SIMPLE: HOT, CURLY MAGGI, GOLDEN CRISPY FRIES AND ALL THE
          TOPPINGS YOU CRAVE. CLASSIC COMFORT OR EXTRA HEAT. NO FUSS, NO
          SHORTCUTS. JUST THE FOOD YOU WANT, ONE MORE BITE."
        </p>
      </div>

      <div className="relative z-[2] mt-[clamp(40px,4cqw,64px)] flex justify-center">
        <a
          href="/our-story"
          className="group inline-flex h-[52px] cursor-pointer items-center gap-[10px] rounded-full border-2 border-nb-red bg-transparent pr-5 pl-[26px] font-body text-[17px] font-semibold whitespace-nowrap text-ink no-underline transition-[background-color,color,transform] duration-[180ms] ease-out hover:bg-nb-red hover:text-cream active:scale-[0.97]"
        >
          <span>READ OUR STORY</span>
          <svg
            width="24"
            height="24"
            viewBox="0 0 38 38"
            fill="none"
            aria-hidden="true"
            className="block text-nb-red transition-[transform,color] duration-[180ms] ease-out group-hover:translate-x-1 group-hover:text-cream"
          >
            <path d="M19.55 10.31l-.75.75a1.27 1.27 0 0 0 0 1.81l4.84 4.87H8.26C7.56 17.74 7 18.24 7 18.94V20c0 .7.56 1.33 1.26 1.33H23.7l-4.9 4.86a1.24 1.24 0 0 0 0 1.75l.75.75c.49.49 1.29.49 1.78 0l8.3-8.3c.24-.24.37-.56.37-.9 0-.34-.13-.65-.37-.89l-8.3-8.3a1.26 1.26 0 0 0-1.78 0z" fill="currentColor" />
          </svg>
        </a>
      </div>
    </section>
  )
}

const PHOTOS = [
  { src: '/assets/reference/friends-sharing.png',      alt: 'Friends sharing a meal', caption: 'good food, great company' },
  { src: '/assets/reference/maggi-fries.png',          alt: 'Maggi and crispy fries',  caption: 'extra cheese, please' },
  { src: '/assets/reference/classic-masala-maggi.png', alt: 'Classic Masala Maggi',    caption: 'loaded with the good stuff' },
]
const INITIAL_RECEIPT_LINES = [
  { qty: '1x', label: 'GOOD FOOD',       mark: '✓', zero: false },
  { qty: '1x', label: 'BOLD FLAVORS',    mark: '✓', zero: false },
  { qty: '1x', label: 'PEOPLE YOU LOVE', mark: '✓', zero: false },
  { qty: '0x', label: 'SHORTCUTS',       mark: '—', zero: true },
]

const RS_POL_POS: Record<number, string> = {
  0: 'z-[3] -rotate-[3deg] group-hover:-rotate-[1deg] group-hover:-translate-y-[6px]',
  1: 'z-[2] rotate-[5deg] translate-x-[4%] translate-y-[1%]',
  2: 'z-[1] -rotate-[8deg] -translate-x-[5%] translate-y-[3%]',
}

function Barcode({ seed }: { seed: string }) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = ((h * 31) + seed.charCodeAt(i)) >>> 0
  const bars: React.ReactNode[] = []
  let x = 0
  let hh = h
  for (let i = 0; x < 300; i++) {
    hh = ((hh * 1103515245) + 12345) >>> 0
    const w = 1 + ((hh >> 8) % 4)
    const gap = 1 + ((hh >> 16) % 3)
    bars.push(<rect key={i} x={x} y={0} width={w} height={46} fill="#1b1b1b" />)
    x += w + gap
  }
  return <svg className="mt-3 mb-1 block h-[46px] w-full" viewBox="0 0 300 46" preserveAspectRatio="none" aria-hidden="true">{bars}</svg>
}

function ReceiptStory() {
  const [order, setOrder] = useState([0, 1, 2])
  const [printPct, setPrintPct] = useState(0)
  const [now, setNow] = useState<Date | null>(null)
  const rootRef = useRef<HTMLElement | null>(null)
  const receiptRef = useRef<HTMLDivElement | null>(null)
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
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const shuffle = () => setOrder((o) => [...o.slice(1), o[0]])
  const goTo = (idx: number) => setOrder((o) => [idx, ...o.filter((x) => x !== idx)])

  const reprint = () => {
    setPrintPct(0)
    const start = performance.now()
    const step = (t: number) => {
      const v = Math.min(1, (t - start) / 1400)
      setPrintPct(1 - Math.pow(1 - v, 3))
      if (v < 1) requestAnimationFrame(step)
    }
    setTimeout(() => requestAnimationFrame(step), 180)
  }

  const clipH = receiptH ? Math.round(receiptH * printPct + 26 * printPct) : (printPct >= 1 ? undefined : 0)
  const date = now ? now.toLocaleDateString('en-US', { month: '2-digit', day: '2-digit', year: 'numeric' }) : '--/--/----'
  const time = now ? now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--'

  return (
    <section
      ref={rootRef}
      aria-label="Made to be shared"
      className="@container relative w-full overflow-hidden bg-cream font-body [--gutter:24px] [--pad:32px] [--pscale:1.05] [--pspan:4] @max-[1100px]:[--pspan:5]"
    >
      <div className="grid grid-cols-12 items-start gap-x-[var(--gutter)] gap-y-0 px-[var(--pad)] py-28 [--col:calc((100cqw-2*var(--pad)-11*var(--gutter))/12)] @max-[900px]:grid-cols-4 @max-[900px]:gap-y-[72px] @max-[900px]:px-5 @max-[900px]:pt-[72px] @max-[900px]:pb-20">
        <div className="col-span-6 col-start-1 flex flex-col items-center self-center pt-8 pb-6 @max-[900px]:col-span-full @max-[900px]:pt-4 @max-[900px]:pb-0">
          <button
            type="button"
            aria-label="Show next photo"
            onClick={shuffle}
            className="group relative aspect-[1/1.12] w-[calc(var(--pscale)*(var(--pspan)*var(--col)+(var(--pspan)-1)*var(--gutter)))] max-w-full cursor-pointer border-0 bg-transparent p-0 [-webkit-tap-highlight-color:transparent] @max-[900px]:w-[min(86%,520px)]"
          >
            <span className="absolute -top-[2.5%] -left-[4%] z-[5] h-[6.5%] w-[22%] -rotate-[38deg] bg-[rgba(255,236,170,0.78)] shadow-[0_1px_2px_rgba(0,0,0,0.1)]" />
            <span className="absolute -top-[2.5%] -right-[4%] z-[5] h-[6.5%] w-[22%] rotate-[38deg] bg-[rgba(255,236,170,0.78)] shadow-[0_1px_2px_rgba(0,0,0,0.1)]" />
            {PHOTOS.map((ph, idx) => {
              const pos = order.indexOf(idx)
              return (
                <figure
                  key={idx}
                  className={`absolute inset-0 m-0 bg-white px-[3.2%] pt-[3.2%] pb-[15%] shadow-[0_30px_60px_-22px_rgba(0,0,0,0.4),0_2px_6px_rgba(0,0,0,0.08)] transition-transform duration-[600ms] ease-[cubic-bezier(.22,1,.36,1)] will-change-transform motion-reduce:transition-none ${
                    RS_POL_POS[pos] || RS_POL_POS[2]
                  }`}
                >
                  <img
                    src={ph.src}
                    alt={ph.alt}
                    loading="lazy"
                    draggable={false}
                    className="pointer-events-none block h-full w-full select-none object-cover"
                  />
                  {ph.caption && (
                    <figcaption className="absolute right-0 bottom-[4.2%] left-0 -rotate-[1.5deg] text-center font-marker text-[clamp(16px,1.7cqw,28px)] text-[#1b1b1b] @max-[900px]:text-[clamp(16px,4.4cqw,26px)]">
                      {ph.caption}
                    </figcaption>
                  )}
                </figure>
              )
            })}
          </button>

          <div className="mt-[clamp(48px,4.4cqw,72px)] flex flex-col items-center gap-[10px] @max-[900px]:mt-12">
            <button
              type="button"
              onClick={shuffle}
              className="cursor-pointer border-0 bg-transparent p-0 font-marker text-[16px] text-ink opacity-65 transition-opacity hover:opacity-100"
            >
              click for more ↻
            </button>
            <div className="flex gap-2">
              {PHOTOS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Show photo ${i + 1}`}
                  aria-pressed={order[0] === i}
                  onClick={() => goTo(i)}
                  className={`h-[10px] w-[10px] cursor-pointer rounded-full border-0 p-0 transition-[opacity,transform] duration-200 ${
                    order[0] === i
                      ? 'scale-[1.2] bg-nb-red opacity-100'
                      : 'bg-ink opacity-20 hover:opacity-50'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="col-span-6 col-start-7 grid grid-cols-6 content-start gap-x-[var(--gutter)] gap-y-8 @max-[900px]:col-span-full @max-[900px]:col-start-auto @max-[900px]:grid-cols-4">
          <h2 className="col-span-full m-0 font-brand text-[clamp(36px,4.4cqw,72px)] font-normal leading-none tracking-[-0.03em] text-ink">
            MADE TO BE <em className="not-italic text-nb-red">SHARED</em>
          </h2>

          <div className="relative col-span-(--pspan) col-start-1 @max-[900px]:col-span-full">
            <div
              className="relative z-[3] h-4 rounded-[8px] bg-gradient-to-b from-[#2a2a2a] to-ink shadow-[inset_0_3px_4px_rgba(255,255,255,0.12),0_6px_14px_-4px_rgba(0,0,0,0.4)]"
              aria-hidden="true"
            />
            <div
              className="relative -mt-2 mx-3 overflow-hidden transition-[height] duration-[120ms] ease-linear motion-reduce:transition-none"
              style={{ height: clipH === undefined ? 'auto' : `${clipH}px` }}
            >
              <div
                ref={receiptRef}
                role="img"
                aria-label="Nitebite receipt"
                className="absolute right-0 bottom-0 left-0 origin-top rotate-[1deg] bg-paper px-[26px] pt-7 pb-[34px] font-mono text-[clamp(12px,1.05cqw,15px)] leading-[1.75] text-[#1b1b1b] shadow-[0_22px_40px_-20px_rgba(0,0,0,0.4)] before:pointer-events-none before:absolute before:inset-0 before:bg-[repeating-linear-gradient(0deg,rgba(0,0,0,0.018)_0_2px,transparent_2px_4px)] before:content-[''] [mask:linear-gradient(#000,#000)_top/100%_calc(100%-12px)_no-repeat,conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_bottom/18px_12px_repeat-x] [-webkit-mask:linear-gradient(#000,#000)_top/100%_calc(100%-12px)_no-repeat,conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_bottom/18px_12px_repeat-x]"
              >
                <div className="text-center text-[1.2em] font-bold tracking-[0.12em]">NIGHTBITE</div>
                <div className="text-center opacity-60">123 FLAVOR ST · BROOKLYN NY</div>
                <hr className="my-[10px] border-0 border-t-2 border-dashed border-black/35" />
                <div className="flex justify-between gap-3 opacity-70">
                  <span>{date}</span>
                  <span>{time}</span>
                </div>
                <div className="flex justify-between gap-3 opacity-70">
                  <span>TABLE 07 · SERVER: MIKE</span>
                </div>
                <hr className="my-[10px] border-0 border-t-2 border-dashed border-black/35" />
                {INITIAL_RECEIPT_LINES.map((l, k) => (
                  <div key={k} className="flex gap-[10px] whitespace-nowrap">
                    <span
                      className={`w-[2.4em] flex-none ${
                        l.zero ? 'line-through decoration-nb-red decoration-2' : ''
                      }`}
                    >
                      {l.qty}
                    </span>
                    <span
                      className={`flex-1 overflow-hidden after:opacity-40 after:content-['_........................................'] ${
                        l.zero ? 'line-through decoration-nb-red decoration-2' : ''
                      }`}
                    >
                      {l.label}
                    </span>
                    <span className={`flex-none font-bold ${l.zero ? 'text-nb-red' : ''}`}>{l.mark}</span>
                  </div>
                ))}
                <hr className="my-[10px] border-0 border-t-2 border-dashed border-black/35" />
                <div className="flex justify-between gap-3 text-[1.25em] font-bold">
                  <span>TOTAL:</span>
                  <span className="text-nb-red">A BRIGHTER DAY</span>
                </div>
                <hr className="my-[10px] border-0 border-t-2 border-dashed border-black/35" />
                <Barcode seed="NITEBITE-A-BRIGHTER-DAY" />
                <div className="text-center opacity-60">THANK YOU · COME HUNGRY</div>
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-1/2 right-[18px] rounded-[6px] border-[3px] border-nb-red px-3 py-[2px] font-stamp text-[1.9em] tracking-[0.06em] text-nb-red mix-blend-multiply transition-[transform,opacity] duration-[350ms,200ms] ease-[cubic-bezier(.34,1.56,.64,1)] motion-reduce:transition-none ${
                    printPct > 0.97 ? 'scale-100 -rotate-[14deg] opacity-85' : 'scale-[1.8] -rotate-[14deg] opacity-0'
                  }`}
                >
                  PAID
                </div>
              </div>
            </div>
          </div>

          <p className="col-span-(--pspan) col-start-1 m-0 text-[clamp(17px,1.35cqw,20px)] font-light leading-[1.5] text-ink @max-[900px]:col-span-full">
            At NIGHTBITE, comfort comes loaded. Hot Maggi, crispy fries, bold
            toppings and a whole lot of love. Pick your bowl, grab your crew and dig in.
          </p>
          <div className="col-span-full flex flex-wrap items-center gap-3">
            <a
              href="/our-story"
              className="group inline-flex min-h-[52px] cursor-pointer items-center gap-[10px] rounded-full border-2 border-ink bg-transparent px-[26px] font-body text-[17px] font-semibold text-ink no-underline transition-[background-color,color] duration-[160ms] ease-out hover:bg-ink hover:text-cream"
            >
              <span>OUR STORY</span>
              <b className="inline-block transition-transform duration-[160ms] ease-out group-hover:translate-x-1" aria-hidden="true">→</b>
            </a>
            <button
              type="button"
              onClick={reprint}
              className="inline-flex min-h-[52px] cursor-pointer items-center gap-[10px] rounded-full border-2 border-transparent bg-transparent px-2 font-body text-[17px] font-semibold text-ink underline underline-offset-4 transition-[background-color,color] duration-[160ms] ease-out hover:bg-transparent hover:text-nb-red active:scale-[0.97]"
            >
              PRINT AGAIN
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

const FALLBACK_BESTSELLERS: CartableItem[] = BESTSELLERS.map((item) => ({
  slug: item.slug,
  name: item.name,
  price: toPriceInt(item.price),
  image: item.image,
  badge: item.badge,
  bestseller: true,
  spicy: item.spicy,
  description: item.description,
  categoryLabel: item.categoryLabel,
}))

function displayPrice(price: string | number): string {
  return typeof price === 'number' ? formatINR(price) : price
}

function Bestsellers({ onInspect }: { onInspect: (item: CartableItem) => void }) {
  const [sectionRef, visible] = useInView(0.12)
  const { categories, loading, error } = useMenu()
  const bestsellers: CartableItem[] = error
    ? FALLBACK_BESTSELLERS
    : categories.flatMap((cat) => cat.items).filter((item) => item.bestseller)

  return (
    <section
      ref={sectionRef}
      className="mx-auto max-w-[1440px] bg-cream px-8 py-[clamp(56px,6vw,96px)] max-[760px]:px-5"
      aria-label="Our bestsellers"
    >
      <div className="mb-8 flex items-end justify-between gap-5 max-[480px]:flex-col max-[480px]:items-start">
        <h2 className="m-0 font-brand text-[clamp(36px,5cqw,72px)] font-normal leading-[0.92] tracking-[-0.04em] text-ink">
          OUR BESTSELLERS
        </h2>
        <a
          href="/menu"
          className="group inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-[10px] rounded-full border-2 border-nb-red bg-transparent px-[26px] font-body text-[17px] font-semibold leading-none whitespace-nowrap text-ink no-underline transition-[background-color,color,border-color,transform] duration-[180ms] ease-out hover:bg-nb-red hover:text-cream active:scale-[0.97]"
        >
          <span>VIEW FULL MENU</span>
          <svg
            width="22"
            height="22"
            viewBox="0 0 38 38"
            fill="none"
            aria-hidden="true"
            className="transition-transform duration-[180ms] ease-out group-hover:translate-x-1"
          >
            <path d="M19.55 10.31l-.75.75a1.27 1.27 0 0 0 0 1.81l4.84 4.87H8.26C7.56 17.74 7 18.24 7 18.94V20c0 .7.56 1.33 1.26 1.33H23.7l-4.9 4.86a1.24 1.24 0 0 0 0 1.75l.75.75c.49.49 1.29.49 1.78 0l8.3-8.3c.24-.24.37-.56.37-.9 0-.34-.13-.65-.37-.89l-8.3-8.3a1.26 1.26 0 0 0-1.78 0z" fill="currentColor" />
          </svg>
        </a>
      </div>
      {loading && !error && bestsellers.length === 0 ? (
        <div
          className="grid grid-cols-4 gap-4 max-[1000px]:grid-cols-2 max-[760px]:gap-[10px] max-[480px]:gap-2"
          aria-hidden="true"
        >
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-[320px] animate-pulse rounded-[14px] bg-card" />
          ))}
        </div>
      ) : bestsellers.length === 0 ? (
        <p className="m-0 font-body text-[16px] text-muted">
          No bestsellers right now.{' '}
          <a href="/menu" className="font-semibold text-nb-red underline underline-offset-4">
            Browse the full menu
          </a>
        </p>
      ) : (
        <div className="grid grid-cols-4 gap-4 max-[1000px]:grid-cols-2 max-[760px]:gap-[10px] max-[480px]:gap-2">
          {bestsellers.map((item, idx) => (
            <div
              key={item.id || item.slug || `${item.name}-${idx}`}
              style={{ transitionDelay: `${idx * 70}ms` }}
              className={`flex flex-col transition-[opacity,transform] duration-500 ease-out motion-reduce:transition-none ${
                visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
              }`}
            >
              <ProductCard
                name={item.name.toUpperCase()}
                price={displayPrice(item.price)}
                image={item.image || item.img || null}
                badge={item.badge || 'FAVORITE'}
                onClick={() => onInspect(item)}
                className="flex-1"
              >
                <div className="mt-4">
                  <AddToCartControl item={item} />
                </div>
              </ProductCard>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

const pageTileClass =
  "group relative block h-[450px] min-w-[280px] overflow-hidden rounded-[16px] text-white no-underline after:absolute after:inset-0 after:bg-black/35 after:transition-[background-color] after:duration-300 after:ease-in-out after:content-[''] hover:after:bg-black/20 max-[760px]:h-[280px] max-[760px]:rounded-[12px] max-[480px]:h-[220px]"
const pageTileLabelClass =
  'absolute top-1/2 left-1/2 z-[1] flex h-full w-full -translate-x-1/2 -translate-y-1/2 items-center justify-center text-center font-brand text-[clamp(32px,4cqw,64px)] font-normal leading-none tracking-[-0.03em] transition-transform duration-300 group-hover:scale-[1.03]'

function PageTiles() {
  const [tilesRef, visible] = useInView(0.15)
  return (
    <div
      ref={tilesRef}
      className={`mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-8 pt-0 pb-[clamp(56px,6vw,96px)] transition-[opacity,transform] duration-500 ease-out max-[760px]:gap-[10px] max-[760px]:px-5 max-[480px]:grid-cols-1 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
      }`}
      aria-label="Explore"
    >
      <a className={pageTileClass} href="/our-story" aria-label="Our Story">
        <img
          src="/assets/reference/friends-sharing.png"
          alt="Friends sharing Nitebite food"
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-400 ease-in-out group-hover:scale-[1.05] motion-reduce:transition-none"
        />
        <span className={pageTileLabelClass}>OUR STORY</span>
      </a>
      <a className={pageTileClass} href="/menu" aria-label="Menu">
        <img
          src="/assets/reference/maggi-fries.png"
          alt="Bowl of Nitebite Maggi with fries"
          loading="lazy"
          className="block h-full w-full object-cover transition-transform duration-400 ease-in-out group-hover:scale-[1.05] motion-reduce:transition-none"
        />
        <span className={pageTileLabelClass}>MENU</span>
      </a>
    </div>
  )
}

export default function Home() {
  const [inspectedItem, setInspectedItem] = useState<CartableItem | null>(null)

  return (
    <>
      <Hero />
      <Manifesto />
      <ReceiptStory />
      <Bestsellers onInspect={setInspectedItem} />
      <PageTiles />
      <ProductModal item={inspectedItem} onClose={() => setInspectedItem(null)} />
    </>
  )
}
