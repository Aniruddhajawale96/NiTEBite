import { useEffect, useRef, useState } from 'react'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'

const NAV: ReadonlyArray<readonly [string, string]> = [
  ['HOME', '/'],
  ['MENU', '/menu'],
  ['OUR STORY', '/our-story'],
  ['EVENTS', '/events'],
  ['CONTACT', '/contact'],
]

function Burger({ open }: { open: boolean }) {
  const groupMotion =
    'origin-center [transform-box:fill-box] transition-[transform,opacity] duration-[280ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none'

  return (
    <svg width="34" height="30" viewBox="0 0 34 30" aria-hidden="true">
      <g className={`${groupMotion} ${open ? 'translate-y-[8px] rotate-45 scale-y-[0.55]' : ''}`}>
        <path d="M3 11 C3 4.5 9 1.5 17 1.5 C25 1.5 31 4.5 31 11 Z" fill="#E8A33D" />
        <circle cx="11" cy="6" r="0.9" fill="#FAF3E6" />
        <circle cx="17" cy="4.6" r="0.9" fill="#FAF3E6" />
        <circle cx="23" cy="6" r="0.9" fill="#FAF3E6" />
      </g>
      <g className={`${groupMotion} ${open ? 'translate-x-[26px] opacity-0' : ''}`}>
        <rect x="2" y="13" width="30" height="4.5" rx="2.25" fill="#5A2A12" />
        <path d="M5 13 H29 L26 16.5 L22 14.5 L18 17 L14 14.5 L10 16.5 Z" fill="#F6C23E" />
      </g>
      <g className={`${groupMotion} ${open ? '-translate-y-[8px] -rotate-45 scale-y-[0.55]' : ''}`}>
        <path d="M3 20 H31 C31 25 27 28 22 28 H12 C7 28 3 25 3 20 Z" fill="#E8A33D" />
      </g>
    </svg>
  )
}

function LogoSVG() {
  return (
    <svg viewBox="0 0 877 187.24" role="img" aria-label="Nightbite" className="block h-auto w-full">
      <g transform="scale(0.7775 1)" fill="currentColor" fillRule="evenodd">
        <path d="M7 13 Q5 6 14 6 L43 5 Q50 5 55 15 L92 91 L89 12 Q89 5 97 6 L128 9 Q135 9 134 18 L131 173 Q131 182 122 183 L94 181 Q88 181 84 173 L46 99 L48 173 Q49 181 40 182 L10 180 Q3 179 4 171 Z" transform="translate(0 0) rotate(-2 68 94)" />
        <path d="M321.53,60.15c-1.22.18-2.79.65-3.86,1.92-1.2,1.43-1.2,3.22-1.21,3.7-.09,3.5-4.49,89.36,1.69,109.62.68,2.23,1.89,5,4.51,6.75,2.19,1.47,4.46,1.61,5.63,1.69,13.86.89,13.73,1.53,32.66,0,1.08-.09,3.24-.29,4.99-1.83,0,0,1.83-1.61,2.45-4.69,1.41-6.98-.05-107.83-.12-112.66.02-.27.11-1.85-1.08-3.15-1.34-1.47-3.2-1.36-3.43-1.35h-42.23ZM334.48,1.69c-3.25.84-6.33,2.48-9.01,4.5-2.44,1.84-4.58,4.15-6.19,6.74-1.9,3.06-3.37,6.56-3.94,10.12-.57,3.52-.35,7.23.56,10.68.86,3.24,2.41,6.37,4.51,8.99,2.24,2.81,6.4,6.17,9.57,7.87,2.25,1.21,4.79,1.93,7.32,2.25,3.57.45,8.34.35,11.82-.56,3.25-.85,6.36-2.44,9.01-4.5,2.85-2.21,5.46-5.35,7.32-8.43,1.35-2.24,2.4-4.73,2.82-7.31.57-3.55.3-8.31-.56-11.81-.74-3.01-2.11-5.92-3.94-8.43-2.11-2.9-4.85-5.39-7.88-7.31-2.56-1.62-5.46-2.87-8.45-3.37-3.55-.6-9.47-.34-12.95.56h-.01Z" transform="translate(141 0) translate(-315 0)" />
        <path d="M168.37,8.43c-3.54-.67-26.28-5.1-29.84-5.62s-18.37-2.01-21.96-2.25C112.97.32,101.58-.11,97.98,0s-14.47,1.06-18.02,1.69c-3.54.63-15.75,3.85-19.15,5.06-3.39,1.21-9.23,3.89-12.39,5.62-3.16,1.73-8.4,5.12-11.26,7.31s-8.25,6.92-10.7,9.56c-2.45,2.64-9.35,11.57-11.26,14.62s-5.98,11.28-7.32,14.62c-1.34,3.34-4.28,12.79-5.07,16.3S.15,91.42,0,95.02c-.16,3.6.61,18.36,1.13,21.92s2.73,12.91,3.94,16.3c1.22,3.39,6.49,14.41,8.45,17.43s9.19,11.6,11.83,14.05,9.26,7.22,12.39,8.99c3.13,1.78,16.27,7.37,19.71,8.43,3.44,1.07,18.95,4.1,22.52,4.5,3.58.4,18.36.71,21.96.56,3.6-.15,12.22-1.05,15.77-1.69,3.54-.64,16.32-3.83,19.71-5.06,3.38-1.23,11.04-4.82,14.08-6.75,3.04-1.93,12.67-9.81,15.2-12.37,2.54-2.55,7.07-8.21,9.01-11.24,1.81-2.82,3.76-5.72,4.51-8.99.8-3.51-.27-60.59-1.13-64.08-.5-2.04-1.88-3.75-2.82-5.62-1.31-.56-2.54-1.4-3.94-1.69-1.66-.34-3.38-.05-5.07,0-3.6.11-70.17,4.28-73.76,4.5-.69.14-1.78.47-2.55,1.39-1.22,1.45-.92,3.53-.83,4.24.82,6.65-1.31,24.44.56,30.92.16.56.46,1.41,1.13,2.25,0,0,1.19,1.51,3.38,2.25,5.48,1.86,18.83-2.98,21.15.31.79,1.12.13,2.94-.32,4.19-.75,2.07-2.19,3.14-4.5,5.06-1.68,1.4-3.6,2.56-5.63,3.37-1.61.64-3.34,1.01-5.07,1.12-3.59.23-8.92-.14-12.39-1.12-2.42-.69-4.68-1.95-6.76-3.37-2.3-1.57-4.53-3.38-6.19-5.62-2.15-2.89-4.71-8.33-5.63-11.81-.92-3.48-1.37-11.59-1.13-15.18.24-3.59,1-7.31,2.25-10.68s4.03-8.37,6.19-11.24c1.59-2.12,3.48-4.07,5.63-5.62,2.92-2.1,7.86-4.46,11.26-5.62,2.72-.93,5.59-1.4,8.45-1.69,3.58-.35,14.42-.15,18.02,0s38.07,3.23,41.67,3.37c1.31.05,2.66.3,3.94,0,1.22-.29,2.25-1.12,3.38-1.69.56-1.31,1.38-2.54,1.69-3.94.77-3.51,1.65-36.91,1.13-40.47-.17-1.17-.5-2.36-1.13-3.37-.7-1.13-1.88-1.87-2.82-2.81v-.02h0Z" transform="translate(201 0) scale(.83 1)" />
        <path d="M6 14 Q5 7 14 7 L47 9 Q54 9 54 18 L52 69 L85 67 L84 15 Q84 6 93 6 L125 4 Q133 4 133 13 L137 173 Q137 182 128 182 L94 180 Q86 180 86 173 L86 119 L52 120 L54 174 Q54 183 45 182 L11 180 Q4 180 4 171 Z" transform="translate(356 0) rotate(1 70 93)" />
        <path d="M7 10 Q5 3 14 4 L130 7 Q138 7 137 16 L134 49 Q134 57 126 57 L99 56 L100 172 Q100 182 91 182 L57 180 Q49 180 50 172 L50 56 L14 57 Q7 57 7 48 Z" transform="translate(500 0) rotate(-2 70 93)" />
        <path d="M9 9 Q8 3 19 4 L68 5 C111 3 136 22 135 52 Q136 80 111 91 C144 104 147 136 129 160 Q113 183 72 183 L14 180 Q7 180 8 172 Z M56 47 L55 74 Q82 77 83 62 Q84 46 56 47 Z M55 112 L55 141 Q89 144 90 127 Q89 109 55 112 Z" transform="translate(646 0) rotate(2 72 93)" />
        <path d="M321.53,60.15c-1.22.18-2.79.65-3.86,1.92-1.2,1.43-1.2,3.22-1.21,3.7-.09,3.5-4.49,89.36,1.69,109.62.68,2.23,1.89,5,4.51,6.75,2.19,1.47,4.46,1.61,5.63,1.69,13.86.89,13.73,1.53,32.66,0,1.08-.09,3.24-.29,4.99-1.83,0,0,1.83-1.61,2.45-4.69,1.41-6.98-.05-107.83-.12-112.66.02-.27.11-1.85-1.08-3.15-1.34-1.47-3.2-1.36-3.43-1.35h-42.23ZM334.48,1.69c-3.25.84-6.33,2.48-9.01,4.5-2.44,1.84-4.58,4.15-6.19,6.74-1.9,3.06-3.37,6.56-3.94,10.12-.57,3.52-.35,7.23.56,10.68.86,3.24,2.41,6.37,4.51,8.99,2.24,2.81,6.4,6.17,9.57,7.87,2.25,1.21,4.79,1.93,7.32,2.25,3.57.45,8.34.35,11.82-.56,3.25-.85,6.36-2.44,9.01-4.5,2.85-2.21,5.46-5.35,7.32-8.43,1.35-2.24,2.4-4.73,2.82-7.31.57-3.55.3-8.31-.56-11.81-.74-3.01-2.11-5.92-3.94-8.43-2.11-2.9-4.85-5.39-7.88-7.31-2.56-1.62-5.46-2.87-8.45-3.37-3.55-.6-9.47-.34-12.95.56h-.01Z" transform="translate(797 0) translate(-315 0)" />
        <path d="M7 10 Q5 3 14 4 L130 7 Q138 7 137 16 L134 49 Q134 57 126 57 L99 56 L100 172 Q100 182 91 182 L57 180 Q49 180 50 172 L50 56 L14 57 Q7 57 7 48 Z" transform="translate(856 0) rotate(2 70 93)" />
        <path d="M836.2,2.81c-1.17-.11-3.89-.34-7.32-.56,0,0-51.31-3.25-85.03,15.74-3.26,1.84-4.51,3.86-5.07,5.06-1.47,3.16-.76,6.34-.56,7.31,3.38,16.52,3.1,63.53,24.78,145.6.56,2.12,1.5,4.12,2.25,6.18,1.31.94,2.43,2.23,3.94,2.81,1.59.61,3.37.59,5.07.56,3.6-.07,7.71-1.1,11.26-1.69,3.55-.59,79.36-14.04,82.77-15.18,1.99-.66,4.09-1.39,5.63-2.81.8-.74,1.31-1.78,1.69-2.81.39-1.07.58-2.23.56-3.37-.24-13.71-6.19-31.48-6.19-31.48-.62-1.8-1.55-4.38-3.94-5.62-2.61-1.35-5.56-.38-6.76,0-6.79,2.18-13.84,3.47-20.65,5.55-9.95,3.04-18.2,5.46-22.14,1.76-1.63-1.53-2.74-4.3-2.82-4.5-.59-1.48-1.87-4.75-.43-6.91.83-1.24,2.24-1.65,2.9-1.83,4.02-1.11,18-4.21,36.95-8.12.51-.08,2.14-.39,3.49-1.82,1.21-1.28,1.5-2.71,1.58-3.24-.66-3.54-4.18-27.06-5.63-30.36-.75-1.72-2.25-3-3.38-4.5-1.13-.19-2.24-.57-3.38-.56-10.44.09-22.61,2.65-35.47,6.75-.71.23-2.42.77-3.94,0-1.72-.88-2.3-3-2.82-5.06-.76-2.96-1.48-5.82-.56-7.87,3.33-7.4,29.3-6.98,38.29-8.44.78-.13,2.44-.45,3.94-1.69,1.04-.86,1.5-2.25,2.25-3.37-.61-3.55-5.63-35.93-6.76-39.35-.33-1-.73-2.9-2.25-4.5-.81-.85-1.66-1.37-2.25-1.67Z" transform="translate(1001 0) translate(-738 0)" />
      </g>
    </svg>
  )
}

function CartPill({ count, bump }: { count: number; bump: boolean }) {
  return (
    <a
      href="/cart"
      aria-label={`Cart (${count} items)`}
      className={`relative inline-flex h-[44px] items-center gap-2 rounded-full border-2 border-ink px-4 font-body text-[14px] font-bold leading-none text-ink no-underline transition-[background-color,color,transform] duration-150 hover:bg-ink hover:text-cream active:scale-95 ${
        bump ? 'scale-110' : 'scale-100'
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M6 6h15l-1.5 9h-12L5 3H2"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.5" cy="19.5" r="1.5" fill="currentColor" />
        <circle cx="17.5" cy="19.5" r="1.5" fill="currentColor" />
      </svg>
      <span
        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 font-body text-[12px] font-bold leading-none tabular-nums transition-colors duration-150 ${
          count > 0 ? 'bg-nb-red text-cream' : 'bg-card text-ink'
        }`}
      >
        {count}
      </span>
    </a>
  )
}

const orderPillClass =
  'group inline-flex min-h-[44px] items-center gap-3 rounded-full bg-nb-red px-[22px] py-[14px] font-body text-[16px] font-semibold leading-none whitespace-nowrap text-cream no-underline transition-[background-color,transform] duration-[160ms] ease-out cursor-pointer [-webkit-tap-highlight-color:transparent] hover:bg-ink active:scale-[0.97]'

export default function Header({ currentPath = '/' }: { currentPath?: string }) {
  const [open, setOpen] = useState(false)
  const { count } = useCart()
  const [bump, setBump] = useState(false)
  const prevCountRef = useRef(count)

  useEffect(() => {
    if (count > prevCountRef.current) {
      setBump(true)
      const t = setTimeout(() => setBump(false), 260)
      prevCountRef.current = count
      return () => clearTimeout(t)
    }
    prevCountRef.current = count
  }, [count])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    if (!open) return () => { document.body.style.overflow = '' }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const isActive = (href: string) =>
    href === '/' ? currentPath === '/' : currentPath === href || currentPath.startsWith(href + '/')

  const { user } = useAuth()

  const authLinks = user
    ? [
        ['ORDERS', '/orders'],
        ['PROFILE', '/profile'],
      ]
    : [['SIGN IN', '/login']]

  return (
    <>
      <div className="@container sticky top-0 z-[900] w-full border-b border-black/[0.06] bg-cream/95 text-ink backdrop-blur-[6px]">
        <header className="grid min-h-[84px] w-full flex-1 grid-cols-[1fr_auto_1fr] items-center gap-6 px-8 py-[16px] @max-[960px]:min-h-[70px] @max-[960px]:grid-cols-[auto_1fr_auto] @max-[960px]:gap-3 @max-[960px]:px-5 @max-[960px]:py-3 @max-[520px]:px-[14px] @max-[520px]:py-[10px]">
          <nav className="flex items-center gap-[26px] @max-[960px]:hidden" aria-label="Primary">
            {NAV.map(([label, href]) => {
              const active = isActive(href)
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`font-body text-[16px] font-semibold leading-none whitespace-nowrap no-underline transition-colors duration-[160ms] ease-out [-webkit-tap-highlight-color:transparent] ${
                    active ? 'text-nb-red underline decoration-2 underline-offset-[6px]' : 'text-ink hover:text-nb-red'
                  }`}
                >
                  {label}
                </a>
              )
            })}
            {authLinks.map(([label, href]) => {
              const active = isActive(href)
              return (
                <a
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={`font-body text-[16px] font-semibold leading-none whitespace-nowrap no-underline transition-colors duration-[160ms] ease-out [-webkit-tap-highlight-color:transparent] ${
                    active ? 'text-nb-red underline decoration-2 underline-offset-[6px]' : 'text-ink hover:text-nb-red'
                  }`}
                >
                  {label}
                </a>
              )
            })}
          </nav>

          <a
            href="/"
            aria-label="Nightbite"
            className="flex w-[210px] max-w-[30cqw] flex-none items-center justify-center text-nb-red no-underline transition-transform duration-150 hover:scale-[1.02] [-webkit-tap-highlight-color:transparent] @max-[960px]:col-start-1 @max-[960px]:row-start-1 @max-[960px]:w-[152px] @max-[960px]:justify-start @max-[520px]:w-[120px]"
          >
            <LogoSVG />
          </a>

          <div className="flex items-center justify-end gap-3 @max-[960px]:col-start-3">
            <CartPill count={count} bump={bump} />
            <a href="/menu" className={`${orderPillClass} @max-[960px]:hidden`}>
              <span>ORDER NOW</span>
              <b className="inline-block transition-transform duration-[160ms] ease-out group-hover:translate-x-1" aria-hidden="true">→</b>
            </a>
            <button
              type="button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="hidden h-12 w-12 cursor-pointer items-center justify-center border-0 bg-transparent p-0 [-webkit-tap-highlight-color:transparent] @max-[960px]:inline-flex"
            >
              <Burger open={open} />
            </button>
          </div>
        </header>
      </div>

      <div
        onClick={() => setOpen(false)}
        aria-hidden="true"
        className={`fixed inset-0 z-[9998] bg-black/35 transition-opacity duration-200 ease-out motion-reduce:transition-none ${
          open ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      <nav
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`fixed top-0 right-0 bottom-0 z-[9999] flex w-[min(420px,100vw)] flex-col bg-cream px-[22px] pt-4 pb-8 text-ink transition-transform duration-[280ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
          open ? 'visible translate-x-0' : 'invisible translate-x-full'
        }`}
      >
        <div className="flex min-h-[56px] items-center justify-between">
          <a
            href="/"
            aria-label="Nightbite"
            onClick={() => setOpen(false)}
            className="flex w-[140px] max-w-none flex-none items-center justify-start text-nb-red no-underline [-webkit-tap-highlight-color:transparent]"
          >
            <LogoSVG />
          </a>
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
            className="inline-flex h-12 w-12 cursor-pointer items-center justify-center border-0 bg-transparent p-0 [-webkit-tap-highlight-color:transparent]"
          >
            <Burger open={true} />
          </button>
        </div>

        <div className="mt-8 flex flex-col">
          {NAV.map(([label, href]) => {
            const active = isActive(href)
            return (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`border-b border-black/10 py-3 font-brand text-[40px] leading-[1.1] tracking-[-0.03em] no-underline transition-colors duration-[160ms] ease-out [-webkit-tap-highlight-color:transparent] ${
                  active ? 'text-nb-red' : 'text-ink hover:text-nb-red'
                }`}
              >
                {label}
              </a>
            )
          })}
          {authLinks.map(([label, href]) => {
            const active = isActive(href)
            return (
              <a
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`border-b border-black/10 py-3 font-brand text-[40px] leading-[1.1] tracking-[-0.03em] no-underline transition-colors duration-[160ms] ease-out [-webkit-tap-highlight-color:transparent] ${
                  active ? 'text-nb-red' : 'text-ink hover:text-nb-red'
                }`}
              >
                {label}
              </a>
            )
          })}
        </div>

        <div className="mt-auto flex flex-col gap-3 pt-6">
          <a
            href="/cart"
            onClick={() => setOpen(false)}
            className="inline-flex min-h-[52px] w-full items-center justify-center rounded-full border-2 border-ink bg-transparent px-[22px] font-body text-[17px] font-semibold text-ink no-underline transition-colors duration-150 hover:bg-ink hover:text-cream"
          >
            VIEW CART ({count})
          </a>
          <a
            href="/menu"
            onClick={() => setOpen(false)}
            className={`${orderPillClass} w-full justify-center px-[22px] py-[18px] text-[18px]`}
          >
            <span>ORDER NOW</span>
            <b className="inline-block transition-transform duration-[160ms] ease-out group-hover:translate-x-1" aria-hidden="true">→</b>
          </a>
        </div>
      </nav>
    </>
  )
}
