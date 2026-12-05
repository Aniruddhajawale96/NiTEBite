import React, { useState } from 'react'

const NAV_LINKS = [
  ['HOME', '/'],
  ['MENU', '/menu'],
  ['OUR STORY', '/our-story'],
  ['EVENTS', '/events'],
  ['FAQ', '/faq'],
  ['CONTACT', '/contact'],
]

function WordmarkSVG() {
  return (
    <svg viewBox="0 0 877 187.24" role="img" aria-label="NIGHTBITE" className="block h-auto w-full">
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

const sectionHeadingClass =
  'm-0 mb-[26px] font-body text-[22px] font-semibold leading-[1.1] uppercase @max-[600px]:mb-4 @max-[600px]:text-[18px]'
const linkColClass = 'flex flex-col gap-3 @max-[600px]:gap-[10px]'
const navLinkClass =
  'font-body text-[20px] font-normal leading-[1.2] text-inherit uppercase no-underline transition-colors duration-150 ease-in-out hover:text-nb-red @max-[600px]:text-[17px]'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState(null) // 'ok' | 'error'

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!email.includes('@')) { setStatus('error'); return }
    setStatus('ok')
    setEmail('')
  }

  return (
    <div className="@container relative w-full overflow-x-hidden overflow-y-visible bg-cream text-ink">
      <footer className="w-full px-12 pt-24 pb-6 font-body @max-[1100px]:px-8 @max-[1100px]:pt-[72px] @max-[1100px]:pb-6 @max-[600px]:px-5 @max-[600px]:pt-14 @max-[600px]:pb-6">
        <div className="grid grid-cols-[1.7fr_1fr_1fr_1fr_1.3fr] items-start gap-x-8 gap-y-10 @max-[1100px]:grid-cols-3 @max-[600px]:grid-cols-2 @max-[600px]:gap-x-5 @max-[600px]:gap-y-9">
          {/* Address */}
          <div className="flex items-start gap-5 @max-[1100px]:col-span-full @max-[600px]:gap-[14px]">
            <svg className="h-9 w-9 flex-none @max-[600px]:h-7 @max-[600px]:w-7" viewBox="0 0 36 36" aria-hidden="true">
              <path d="M18.003 0.9C10.15 0.9 3.79 7.26 3.79 15.11C3.79 25.6 14 35.1 18 35.1C22 35.1 32.21 25.6 32.21 15.11C32.21 7.26 25.85 0.9 18.003 0.9ZM18 21.84C14.47 21.85 11.6 19.01 11.59 15.48V15.39C11.61 11.85 14.5 8.99 18.04 9.01C21.58 9.04 24.43 11.93 24.41 15.47C24.39 18.99 21.53 21.84 18 21.84Z" fill="currentColor" />
            </svg>
            <div>
              <p className="m-0 whitespace-pre-line text-[22px] font-semibold leading-[1.15] uppercase @max-[600px]:text-[18px]">
                123 FLAVOR STREET{'\n'}BROOKLYN, NY 11211
              </p>
              <a
                href="mailto:hello@nitebite.com"
                className="mt-3 inline-block text-[18px] font-normal text-inherit no-underline transition-colors duration-150 ease-in-out hover:text-nb-red"
              >
                hello@nitebite.com
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <nav aria-label="Quick links">
            <h3 className={sectionHeadingClass}>QUICK LINKS</h3>
            <div className={linkColClass}>
              {NAV_LINKS.map(([label, href]) => (
                <a key={href} href={href} className={navLinkClass}>
                  {label}
                </a>
              ))}
            </div>
          </nav>

          {/* Social */}
          <nav aria-label="Social">
            <h3 className={sectionHeadingClass}>SOCIAL</h3>
            <div className={linkColClass}>
              {['INSTAGRAM', 'TIKTOK', 'YOUTUBE', 'FACEBOOK'].map(s => (
                <span
                  key={s}
                  className="font-body text-[20px] font-normal leading-[1.2] text-inherit uppercase @max-[600px]:text-[17px]"
                >
                  {s}
                </span>
              ))}
            </div>
          </nav>

          {/* Company */}
          <nav aria-label="Company">
            <h3 className={sectionHeadingClass}>COMPANY</h3>
            <div className={linkColClass}>
              <a href="/privacy" className={navLinkClass}>PRIVACY</a>
              <a href="/terms" className={navLinkClass}>TERMS</a>
              <a href="/instructions" className={navLinkClass}>INSTRUCTIONS</a>
            </div>
          </nav>

          {/* Newsletter */}
          <div className="@max-[1100px]:col-span-full @max-[1100px]:max-w-[420px]">
            <h3 className={sectionHeadingClass}>JOIN THE NITEBITE CREW</h3>
            <p className="-mt-3 mb-0 text-[20px] font-normal leading-[1.3] @max-[600px]:text-[17px]">
              Get exclusive drops, events and more.
            </p>
            <form
              className={`mt-6 flex h-[60px] max-w-[320px] items-center rounded-full border-[1.5px] pl-[22px] pr-[6px] transition-colors duration-[160ms] ease-out @max-[600px]:h-[54px] ${
                status === 'error' ? 'border-nb-red' : 'border-current'
              }`}
              aria-label="Newsletter signup"
              onSubmit={handleSubmit}
              noValidate
            >
              <input
                type="email"
                placeholder="Your email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                aria-label="Your email"
                aria-invalid={status === 'error'}
                className="min-w-0 flex-1 border-0 bg-transparent font-body text-[20px] text-inherit outline-none placeholder:text-inherit placeholder:opacity-100 @max-[600px]:text-[17px]"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="group flex h-12 w-12 flex-none cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red text-cream @max-[600px]:h-11 @max-[600px]:w-11"
              >
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                  className="transition-transform duration-[160ms] ease-out group-hover:translate-x-[3px]"
                >
                  <path d="M4 12h15M13 5l7 7-7 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </form>
            <div
              className={`mt-[14px] min-h-[20px] text-[16px] ${
                status === 'error' ? 'text-nb-red' : 'text-muted'
              }`}
              role="status"
              aria-live="polite"
            >
              {status === 'ok' && "Thanks! You're on the list."}
              {status === 'error' && 'Enter a valid email.'}
            </div>
          </div>
        </div>

        {/* Full-width wordmark at bottom */}
        <div className="relative mt-[72px] w-full leading-none text-nb-red @max-[1100px]:mt-14 @max-[600px]:mt-11" aria-hidden="true">
          <WordmarkSVG />
        </div>
      </footer>
    </div>
  )
}
