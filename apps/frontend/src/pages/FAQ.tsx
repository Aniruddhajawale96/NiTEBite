import { useState } from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'

const QUESTIONS: ReadonlyArray<readonly [string, string]> = [
  [
    'Do you have vegetarian options?',
    'We offer a full range of vegetarian Maggi bowls — Classic Masala, Cheese, Corn, Paneer and more. Everything on the Maggi menu is vegetarian.',
  ],
  [
    'Can I order delivery?',
    'Yes. Order through our delivery partners or call ahead for pickup. Tap Order Now in the menu for delivery options.',
  ],
  [
    'What about allergens and gluten?',
    'Our Maggi contains wheat. Tell us about any allergies when you order — our kitchen is shared so we cannot guarantee zero cross-contact.',
  ],
  [
    'Do you take reservations?',
    'Walk-in only for small groups. For 10 or more, send a request from the Events page and we will hold the long table.',
  ],
  [
    'Can I customise my bowl?',
    'You can add toppings and choose your spice level. Ask at the counter or note it in your delivery order.',
  ],
  [
    'What are your opening hours?',
    'Please contact us for current hours — they vary by location and season.',
  ],
  [
    'Do you cater events and offices?',
    'Yes. Send a request from the Events page with your date, headcount and what you are celebrating.',
  ],
  [
    'Which payments do you accept?',
    'Please contact us for current payment options at your location.',
  ],
]

function FAQAccordion() {
  const [open, setOpen] = useState(0)
  return (
    <div className="flex flex-col border-t border-black/10">
      {QUESTIONS.map(([q, a], i) => {
        const isOpen = open === i
        return (
          <div className="border-b border-black/10" key={q}>
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={`faq-answer-${i}`}
              onClick={() => setOpen(isOpen ? -1 : i)}
              className="flex w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent py-6 text-left font-brand text-[clamp(18px,2vw,24px)] font-normal leading-[1.2] tracking-[-0.02em] text-ink transition-colors duration-150 hover:text-nb-red"
            >
              <span>{q}</span>
              <span
                className={`flex h-9 w-9 flex-none items-center justify-center rounded-full border-2 font-body text-[22px] font-semibold leading-none transition-colors duration-150 ${
                  isOpen
                    ? 'border-nb-red bg-nb-red text-cream'
                    : 'border-black/15 bg-transparent text-ink'
                }`}
              >
                {isOpen ? '×' : '+'}
              </span>
            </button>
            <div
              id={`faq-answer-${i}`}
              hidden={!isOpen}
              className="pb-6 font-body text-[clamp(15px,1.3vw,18px)] font-light leading-[1.6] text-muted"
            >
              {a}
            </div>
          </div>
        )
      })}
    </div>
  )
}

export default function FAQ() {
  return (
    <main>
      <div className="mx-auto max-w-[1440px] bg-cream px-8 py-[clamp(64px,8vw,112px)] max-[760px]:px-5">
        <span className="mb-5 block text-center font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          FAQ
        </span>
        <h1 className="m-0 mb-4 text-center font-brand text-[clamp(36px,5vw,72px)] font-normal leading-none tracking-[-0.04em] text-ink uppercase">
          GOOD QUESTIONS.<br />QUICK ANSWERS.
        </h1>
        <p className="mx-auto mt-0 mb-14 max-w-[540px] text-center font-body text-[clamp(16px,1.4vw,20px)] font-light leading-[1.5] text-muted">
          Ordering, groups, allergens and visiting us — the short version.
        </p>

        <div className="mx-auto max-w-[860px]">
          <FAQAccordion />

          <div className="mx-auto mt-[clamp(48px,6vw,80px)] flex max-w-[860px] flex-col items-center gap-5 rounded-[20px] bg-nb-red px-[clamp(32px,5vw,80px)] py-[clamp(40px,6vw,80px)] text-center max-[760px]:px-6 max-[760px]:py-9">
            <span className="font-body text-[13px] font-bold leading-none tracking-[0.12em] text-cream uppercase opacity-80">
              STILL HUNGRY?
            </span>
            <h2 className="m-0 font-brand text-[clamp(32px,4vw,56px)] font-normal leading-none tracking-[-0.03em] text-cream uppercase">
              ASK US ANYTHING.
            </h2>
            <p className="m-0 max-w-[480px] font-body text-[clamp(15px,1.2vw,18px)] font-light leading-[1.5] text-cream opacity-90">
              Call during opening hours or send us a message — we usually reply the same day.
            </p>
            <ActionButton href="/contact" variant="cream-outline">CONTACT US</ActionButton>
          </div>
        </div>
      </div>
    </main>
  )
}
