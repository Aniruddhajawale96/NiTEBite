import React, { useState } from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'

const REF = '/assets/reference/'

interface PartyPack {
  name: string
  price: string
  guests: string
  defaultGuests: string
  defaultType: string
  perks: string[]
  highlight: boolean
  badge: string | null
}

const EVENT_TYPES = [
  {
    label: 'BIRTHDAYS',
    optionValue: 'Birthday',
    guests: 'UP TO 20 GUESTS',
    desc: 'Long table, cake welcome.',
    image: REF + 'friends-sharing.png',
    alt: 'Friends celebrating at Nitebite',
  },
  {
    label: 'TEAM LUNCHES',
    optionValue: 'Team Lunch',
    guests: '10–40 GUESTS',
    desc: 'Set menu, one invoice.',
    image: REF + 'friends-sharing.png',
    alt: 'Team lunch at Nitebite',
  },
  {
    label: 'FULL BUYOUT',
    optionValue: 'Full Buyout',
    guests: 'UP TO 80 GUESTS',
    desc: 'The whole place, your playlist.',
    image: REF + 'friends-sharing.png',
    alt: 'Full venue buyout at Nitebite',
  },
] as const

const PACKS: PartyPack[] = [
  {
    name: 'THE STACK',
    price: '₹999',
    guests: '10–20 GUESTS',
    defaultGuests: '15',
    defaultType: 'Birthday',
    perks: [
      'Classic Maggi & salted fries',
      'Long table reserved',
      'Bring your own cake',
    ],
    highlight: false,
    badge: null,
  },
  {
    name: 'THE FEAST',
    price: '₹1,499',
    guests: '20–40 GUESTS',
    defaultGuests: '25',
    defaultType: 'Team Lunch',
    perks: [
      'Cheesy Maggi bowls to share',
      'Spicy Maggi & loaded fries',
      'Your own section of the room',
    ],
    highlight: true,
    badge: 'MOST BOOKED',
  },
  {
    name: 'FULL BUYOUT',
    price: '₹2,500+',
    guests: '40–80 GUESTS',
    defaultGuests: '50',
    defaultType: 'Full Buyout',
    perks: [
      'The whole place, all night',
      'Custom menu & your playlist',
      'Dedicated host on the floor',
    ],
    highlight: false,
    badge: null,
  },
]

const EVENT_TYPE_OPTIONS = ['Birthday', 'Team Lunch', 'Full Buyout', 'Other']

const formLabelClass = 'font-body text-[13px] font-semibold leading-none tracking-[0.06em] text-muted uppercase'
const formInputClass =
  'w-full appearance-none rounded-[10px] border-2 border-transparent bg-card px-[18px] py-[14px] font-body text-[16px] font-normal leading-none text-ink outline-none transition-[border-color] duration-[180ms] focus:border-nb-red'

interface EventFormState {
  name: string
  email: string
  phone: string
  date: string
  guests: string
  type: string
  message: string
}

export default function Events() {
  const [selectedPack, setSelectedPack] = useState<string | null>(null)
  const [form, setForm] = useState<EventFormState>({
    name: '',
    email: '',
    phone: '',
    date: '',
    guests: '',
    type: '',
    message: '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof EventFormState, string>>>({})
  const [submitted, setSubmitted] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target
    const key = name as keyof EventFormState
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const pickPack = (pack: PartyPack) => {
    setSelectedPack(pack.name)
    setSubmitted(false)
    setForm((prev) => ({
      ...prev,
      type: pack.defaultType,
      guests: prev.guests || pack.defaultGuests,
      message: prev.message || `Interested in the ${pack.name} party pack.`,
    }))
    const el = document.getElementById('enquiry-form')
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 96
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  const pickEventType = (optionValue: string) => {
    setSubmitted(false)
    setForm((prev) => ({ ...prev, type: optionValue }))
    const el = document.getElementById('enquiry-form')
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 96
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: Partial<Record<keyof EventFormState, string>> = {}
    if (!form.name.trim()) nextErrors.name = 'Please enter your name.'
    if (!form.email.trim() || !form.email.includes('@')) nextErrors.email = 'Please enter a valid email.'
    if (!form.date) nextErrors.date = 'Please pick an event date.'
    if (!form.guests || Number(form.guests) < 1) nextErrors.guests = 'Enter expected guest count.'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})
    setSubmitted(true)
  }

  return (
    <main className="bg-cream pb-[clamp(64px,8vw,112px)]">
      <div className="mx-auto max-w-[1440px] px-8 pt-[clamp(64px,8vw,112px)] pb-12 text-center max-[760px]:px-5">
        <span className="mb-5 block font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          PRIVATE EVENTS
        </span>
        <h1 className="m-0 mb-5 font-brand text-[clamp(36px,5.5vw,80px)] font-normal leading-none tracking-[-0.04em] text-ink uppercase">
          BIG TABLE.<br />BIGGER APPETITE.
        </h1>
        <p className="mx-auto my-0 max-w-[580px] font-body text-[clamp(16px,1.4vw,20px)] font-light leading-[1.5] text-muted">
          Birthdays, team lunches, office catering or the whole place to yourselves.
          Tell us the date and the crew size — we will keep the noodles hot.
        </p>
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-3 gap-4 px-8 pt-0 pb-12 max-[760px]:grid-cols-1 max-[760px]:px-5">
        {EVENT_TYPES.map((et) => (
          <button
            type="button"
            key={et.label}
            onClick={() => pickEventType(et.optionValue)}
            className="group flex cursor-pointer flex-col overflow-hidden rounded-[16px] border-0 bg-card p-0 text-left transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_10px_22px_rgba(0,0,0,0.09)]"
          >
            <div className="h-[220px] w-full shrink-0 overflow-hidden max-[760px]:h-[180px]">
              <img
                src={et.image}
                alt={et.alt}
                loading="lazy"
                className="block h-full w-full object-cover transition-transform duration-400 ease-in-out group-hover:scale-[1.04] motion-reduce:transition-none"
              />
            </div>
            <div className="flex flex-1 flex-col gap-2 p-6">
              <h2 className="m-0 font-brand text-[clamp(18px,1.8vw,24px)] font-normal leading-none tracking-[-0.02em] text-ink uppercase">
                {et.label}
              </h2>
              <span className="font-body text-[13px] font-bold leading-none tracking-[0.08em] text-nb-red uppercase">
                {et.guests}
              </span>
              <p className="m-0 font-body text-[15px] font-normal leading-[1.5] text-muted">
                {et.desc}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="mx-auto max-w-[1440px] border-t border-black/[0.08] px-8 py-[clamp(48px,6vw,80px)] max-[760px]:px-5">
        <span className="mb-4 block font-body text-[13px] font-bold leading-none tracking-[0.1em] text-muted uppercase">
          PARTY PACKS
        </span>
        <h2 className="m-0 mb-9 font-brand text-[clamp(28px,3.5vw,52px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
          PICK YOUR PARTY PACK
        </h2>
        <div className="mb-5 grid grid-cols-3 gap-4 max-[1000px]:max-w-[480px] max-[1000px]:grid-cols-1 max-[1000px]:gap-3 max-[760px]:max-w-full">
          {PACKS.map((pack) => {
            const isSelected = selectedPack === pack.name
            return (
              <button
                type="button"
                key={pack.name}
                onClick={() => pickPack(pack)}
                aria-pressed={isSelected}
                className={`relative flex cursor-pointer flex-col gap-4 rounded-[16px] border-2 px-6 py-7 text-left transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:shadow-[0_12px_24px_rgba(0,0,0,0.1)] ${
                  pack.highlight ? 'bg-nb-red text-cream' : 'bg-card text-ink'
                } ${
                  isSelected ? 'border-ink ring-2 ring-ink/20' : 'border-transparent'
                }`}
              >
                {pack.badge && (
                  <span className="inline-flex self-start rounded-full bg-mustard px-3 py-[5px] font-body text-[12px] font-bold leading-none tracking-[0.06em] text-ink uppercase">
                    {pack.badge}
                  </span>
                )}
                <h3 className="m-0 font-brand text-[clamp(20px,2vw,28px)] font-normal leading-none tracking-[-0.02em] uppercase">
                  {pack.name}
                </h3>
                <div className={`font-body text-[clamp(28px,3vw,44px)] font-bold leading-none ${pack.highlight ? 'text-cream' : ''}`}>
                  {pack.price}
                  <sub className="align-baseline text-[0.55em] font-normal opacity-80">/guest</sub>
                </div>
                <div className="font-body text-[13px] font-bold leading-none tracking-[0.08em] uppercase opacity-75">
                  {pack.guests}
                </div>
                <ul className="m-0 flex list-disc flex-col gap-2 pl-[18px]">
                  {pack.perks.map((perk) => (
                    <li key={perk} className="font-body text-[15px] font-normal leading-[1.4] opacity-90">
                      {perk}
                    </li>
                  ))}
                </ul>
                <span
                  className={`mt-auto inline-flex items-center gap-1.5 pt-2 font-body text-[13px] font-bold tracking-[0.06em] uppercase ${
                    pack.highlight ? 'text-mustard' : 'text-nb-red'
                  }`}
                >
                  {isSelected ? '✓ SELECTED — FILL ENQUIRY BELOW' : 'SELECT THIS PACK →'}
                </span>
              </button>
            )
          })}
        </div>
        <p className="text-center font-body text-[13px] font-normal leading-[1.5] text-muted">
          Example prices — confirm with us. Tax and gratuity added.
        </p>
      </div>

      <div id="enquiry-form" className="mx-auto max-w-[1440px] border-t border-black/[0.08] px-8 py-[clamp(48px,6vw,80px)] max-[760px]:px-5">
        <h2 className="m-0 mb-9 font-brand text-[clamp(28px,3.5vw,52px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
          TELL US ABOUT YOUR PARTY
        </h2>

        {submitted ? (
          <div className="max-w-[640px] rounded-[20px] bg-card p-8" role="status">
            <span className="mb-2 block font-body text-[13px] font-bold tracking-[0.1em] text-nb-red uppercase">
              ENQUIRY RECEIVED
            </span>
            <h3 className="m-0 mb-3 font-brand text-[32px] leading-none text-ink uppercase">
              THANKS, {form.name.toUpperCase()}!
            </h3>
            <p className="m-0 mb-6 font-body text-[16px] font-light leading-[1.55] text-muted">
              We've noted your {form.type || 'event'} request for {form.guests} guests on {form.date}.
              Our team will reach out at <strong className="font-semibold text-ink">{form.email}</strong> shortly.
            </p>
            <ActionButton
              variant="red"
              arrow={false}
              onClick={() => {
                setSubmitted(false)
                setForm({ name: '', email: '', phone: '', date: '', guests: '', type: '', message: '' })
                setSelectedPack(null)
              }}
            >
              SEND ANOTHER REQUEST
            </ActionButton>
          </div>
        ) : (
          <form
            className="grid max-w-[760px] grid-cols-2 gap-4 max-[760px]:grid-cols-1"
            onSubmit={handleSubmit}
            noValidate
          >
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="ev-name" className={formLabelClass}>Name *</label>
              <input
                id="ev-name" name="name" type="text" required
                placeholder="Your name"
                value={form.name} onChange={handleChange}
                aria-invalid={Boolean(errors.name)}
                className={`${formInputClass} ${errors.name ? 'border-nb-red!' : ''}`}
              />
              {errors.name && <span className="font-body text-[12px] text-nb-red">{errors.name}</span>}
            </div>
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="ev-email" className={formLabelClass}>Email *</label>
              <input
                id="ev-email" name="email" type="email" required
                placeholder="you@example.com"
                value={form.email} onChange={handleChange}
                aria-invalid={Boolean(errors.email)}
                className={`${formInputClass} ${errors.email ? 'border-nb-red!' : ''}`}
              />
              {errors.email && <span className="font-body text-[12px] text-nb-red">{errors.email}</span>}
            </div>
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="ev-phone" className={formLabelClass}>Phone</label>
              <input
                id="ev-phone" name="phone" type="tel"
                placeholder="+00 000 000 0000"
                value={form.phone} onChange={handleChange}
                className={formInputClass}
              />
            </div>
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="ev-date" className={formLabelClass}>Date *</label>
              <input
                id="ev-date" name="date" type="date" required
                value={form.date} onChange={handleChange}
                aria-invalid={Boolean(errors.date)}
                className={`${formInputClass} ${errors.date ? 'border-nb-red!' : ''}`}
              />
              {errors.date && <span className="font-body text-[12px] text-nb-red">{errors.date}</span>}
            </div>
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="ev-guests" className={formLabelClass}>Guests *</label>
              <input
                id="ev-guests" name="guests" type="number" required min="1"
                placeholder="e.g. 20"
                value={form.guests} onChange={handleChange}
                aria-invalid={Boolean(errors.guests)}
                className={`${formInputClass} ${errors.guests ? 'border-nb-red!' : ''}`}
              />
              {errors.guests && <span className="font-body text-[12px] text-nb-red">{errors.guests}</span>}
            </div>
            <div className="flex flex-col gap-[6px]">
              <label htmlFor="ev-type" className={formLabelClass}>Event type</label>
              <div className="relative">
                <select
                  id="ev-type" name="type"
                  value={form.type} onChange={handleChange}
                  className={`${formInputClass} pr-11`}
                >
                  <option value="">Select one…</option>
                  {EVENT_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <svg
                  width="12"
                  height="8"
                  viewBox="0 0 12 8"
                  aria-hidden="true"
                  className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted"
                >
                  <path d="M1 1l5 5 5-5" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round" />
                </svg>
              </div>
            </div>
            <div className="col-span-full flex flex-col gap-[6px] max-[760px]:col-auto">
              <label htmlFor="ev-message" className={formLabelClass}>Message</label>
              <textarea
                id="ev-message" name="message"
                placeholder="Tell us anything else — theme, dietary needs, special requests…"
                value={form.message} onChange={handleChange}
                className={`${formInputClass} min-h-[120px] resize-y leading-[1.5]`}
              />
            </div>
            <div className="col-span-full max-[760px]:col-auto">
              <button
                type="submit"
                className="group inline-flex min-h-[52px] cursor-pointer items-center justify-center gap-[10px] rounded-full border-2 border-nb-red bg-nb-red px-[26px] font-body text-[17px] font-semibold leading-none whitespace-nowrap text-cream transition-[background-color,color,border-color,transform] duration-[180ms] ease-in-out hover:border-ink hover:bg-ink active:scale-[0.97]"
              >
                <span>SEND REQUEST</span>
                <span aria-hidden="true" className="inline-block text-[24px] transition-transform duration-[180ms] ease-in-out group-hover:translate-x-1">→</span>
              </button>
            </div>
          </form>
        )}
      </div>

      <div className="mx-auto grid max-w-[1440px] grid-cols-2 gap-4 px-8 pt-0 pb-[clamp(48px,6vw,80px)] max-[760px]:gap-[10px] max-[760px]:px-5 max-[480px]:grid-cols-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            className="group aspect-[4/3] overflow-hidden rounded-[16px] bg-card max-[760px]:rounded-[12px]"
            key={i}
          >
            <img
              src={REF + 'friends-sharing.png'}
              alt="Guests enjoying a Nitebite event"
              loading="lazy"
              className="block h-full w-full object-cover transition-transform duration-400 ease-in-out group-hover:scale-[1.03] motion-reduce:transition-none"
            />
          </div>
        ))}
      </div>
    </main>
  )
}
