import React from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'

const REF = '/assets/reference/'

const cardClass = 'flex flex-col gap-4 rounded-[16px] bg-card p-8'
const cardHeadingClass = 'm-0 font-brand text-[clamp(18px,1.8vw,24px)] font-normal leading-none tracking-[-0.02em] text-ink uppercase'
const cardBodyClass = 'm-0 font-body text-[15px] font-normal leading-[1.7] text-ink [&_span]:block'
const cardLabelClass = 'mb-1 font-body text-[12px] font-semibold leading-none tracking-[0.08em] text-muted uppercase'

export default function Contact() {
  return (
    <main className="bg-cream pb-[clamp(64px,8vw,112px)]">
      {/* Hero */}
      <div className="mx-auto max-w-[1440px] px-8 pt-[clamp(64px,8vw,112px)] pb-12 text-center max-[760px]:px-5">
        <span className="mb-5 block font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          CONTACT
        </span>
        <h1 className="m-0 mb-5 font-brand text-[clamp(36px,5vw,72px)] font-normal leading-none tracking-[-0.04em] text-ink uppercase">
          COME HUNGRY.<br />LEAVE HAPPY.
        </h1>
        <p className="mx-auto my-0 max-w-[540px] font-body text-[clamp(16px,1.4vw,20px)] font-light leading-[1.5] text-muted">
          Walk in, call ahead or drop us a line. Big group or private party?
          Tell us and we will save you the long table.
        </p>
      </div>

      {/* Info cards */}
      <div className="mx-auto grid max-w-[1440px] grid-cols-3 gap-4 px-8 pt-0 pb-12 max-[760px]:grid-cols-1 max-[760px]:px-5">
        <div className={cardClass}>
          <h2 className={cardHeadingClass}>VISIT US</h2>
          <div className={cardBodyClass}>
            <span className={cardLabelClass}>Address</span>
            <span>123 Flavor Street</span>
            <span>Your City — Placeholder</span>
            <span className="mt-2">
              Please contact us to confirm the full address.
            </span>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className={cardHeadingClass}>OPENING HOURS</h2>
          <div className={cardBodyClass}>
            <span className={cardLabelClass}>Weekdays</span>
            <span>Mon – Thu: 11:00 – 22:00</span>
            <span className={`mt-2 ${cardLabelClass}`}>Weekends</span>
            <span>Fri – Sat: 11:00 – 00:00</span>
            <span>Sun: 12:00 – 21:00</span>
            <span className="mt-2 text-[13px] opacity-70">
              Placeholder hours — confirm before visiting.
            </span>
          </div>
        </div>

        <div className={cardClass}>
          <h2 className={cardHeadingClass}>SAY HELLO</h2>
          <div className={cardBodyClass}>
            <span className={cardLabelClass}>Phone</span>
            <span>+00 000 000 0000</span>
            <span className={`mt-2 ${cardLabelClass}`}>Email</span>
            <span>hello@nitebite.example</span>
            <span className="mt-2 text-[13px] opacity-70">
              Placeholder details — replace before publishing.
            </span>
          </div>
        </div>
      </div>

      {/* Photo */}
      <div className="mx-auto max-w-[1440px] px-8 pt-0 pb-12 max-[760px]:px-5">
        <div className="h-[400px] overflow-hidden rounded-[16px] bg-card max-[760px]:h-[260px] max-[760px]:rounded-[12px]">
          <img
            src={REF + 'friends-sharing.png'}
            alt="Friends enjoying a meal at Nitebite"
            loading="lazy"
            className="block h-full w-full object-cover"
          />
        </div>
      </div>

      {/* CTA Banner */}
      <div className="mx-auto max-w-[1440px] px-8 max-[760px]:px-5">
        <div className="flex flex-col items-center gap-5 rounded-[20px] bg-nb-red px-[clamp(32px,5vw,80px)] py-[clamp(40px,6vw,80px)] text-center max-[760px]:rounded-[16px] max-[760px]:px-6 max-[760px]:py-9">
          <span className="font-body text-[13px] font-bold leading-none tracking-[0.12em] text-cream uppercase opacity-80">
            PRIVATE EVENTS
          </span>
          <h2 className="m-0 font-brand text-[clamp(32px,4vw,56px)] font-normal leading-none tracking-[-0.03em] text-cream uppercase">
            PLANNING A PARTY?
          </h2>
          <p className="m-0 max-w-[480px] font-body text-[clamp(15px,1.2vw,18px)] font-light leading-[1.5] text-cream opacity-90">
            Birthdays, team lunches or a full buyout — book the long table
            and we'll keep the noodles hot.
          </p>
          <ActionButton href="/events" variant="cream-outline">
            BOOK THE LONG TABLE
          </ActionButton>
        </div>
      </div>
    </main>
  )
}
