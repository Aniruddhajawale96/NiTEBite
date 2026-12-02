import React, { useState } from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'
import '../styles/events.css'

const REF = '/assets/reference/'

const EVENT_TYPES = [
  {
    label: 'BIRTHDAYS',
    guests: 'UP TO 20 GUESTS',
    desc: 'Long table, cake welcome.',
    image: REF + 'friends-sharing.png',
    alt: 'Friends celebrating at Nitebite',
  },
  {
    label: 'TEAM LUNCHES',
    guests: '10–40 GUESTS',
    desc: 'Set menu, one invoice.',
    image: REF + 'friends-sharing.png',
    alt: 'Team lunch at Nitebite',
  },
  {
    label: 'FULL BUYOUT',
    guests: 'UP TO 80 GUESTS',
    desc: 'The whole place, your playlist.',
    image: REF + 'friends-sharing.png',
    alt: 'Full venue buyout at Nitebite',
  },
]

const PACKS = [
  {
    name: 'THE STACK',
    price: '₹999',
    guests: '10–20 GUESTS',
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

export default function Events() {
  const [form, setForm] = useState({
    name: '', email: '', phone: '', date: '',
    guests: '', type: '', message: '',
  })

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    // UI only — no submission
  }

  return (
    <main className="events-page">

      {/* Hero */}
      <div className="events-hero">
        <span className="events-hero__kicker">PRIVATE EVENTS</span>
        <h1 className="events-hero__title">BIG TABLE.<br />BIGGER APPETITE.</h1>
        <p className="events-hero__subtitle">
          Birthdays, team lunches, office catering or the whole place to yourselves.
          Tell us the date and the crew size — we will keep the noodles hot.
        </p>
      </div>

      {/* Event type cards */}
      <div className="events-types">
        {EVENT_TYPES.map(et => (
          <div className="events-type-card" key={et.label}>
            <div className="events-type-card__photo">
              <img src={et.image} alt={et.alt} loading="lazy" />
            </div>
            <div className="events-type-card__body">
              <h2 className="events-type-card__label">{et.label}</h2>
              <span className="events-type-card__guests">{et.guests}</span>
              <p className="events-type-card__desc">{et.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Party packs */}
      <div className="events-packs">
        <span className="events-packs__kicker">PARTY PACKS</span>
        <h2 className="events-packs__heading">PICK YOUR PARTY PACK</h2>
        <div className="events-packs__grid">
          {PACKS.map(pack => (
            <div
              key={pack.name}
              className={'events-pack-card' + (pack.highlight ? ' events-pack-card--highlight' : '')}
            >
              {pack.badge && (
                <span className="events-pack-card__badge">{pack.badge}</span>
              )}
              <h3 className="events-pack-card__name">{pack.name}</h3>
              <div className="events-pack-card__price">
                {pack.price}<sub>/guest</sub>
              </div>
              <div className="events-pack-card__guests">{pack.guests}</div>
              <ul className="events-pack-card__perks">
                {pack.perks.map(perk => (
                  <li key={perk}>{perk}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="events-packs__note">
          Example prices — confirm with us. Tax and gratuity added.
        </p>
      </div>

      {/* Enquiry form */}
      <div className="events-form-section">
        <h2 className="events-form-section__heading">TELL US ABOUT YOUR PARTY</h2>
        <form className="events-form" onSubmit={handleSubmit} noValidate>
          <div className="events-form__group">
            <label htmlFor="ev-name">Name *</label>
            <input
              id="ev-name" name="name" type="text" required
              placeholder="Your name"
              value={form.name} onChange={handleChange}
            />
          </div>
          <div className="events-form__group">
            <label htmlFor="ev-email">Email *</label>
            <input
              id="ev-email" name="email" type="email" required
              placeholder="you@example.com"
              value={form.email} onChange={handleChange}
            />
          </div>
          <div className="events-form__group">
            <label htmlFor="ev-phone">Phone</label>
            <input
              id="ev-phone" name="phone" type="tel"
              placeholder="+00 000 000 0000"
              value={form.phone} onChange={handleChange}
            />
          </div>
          <div className="events-form__group">
            <label htmlFor="ev-date">Date *</label>
            <input
              id="ev-date" name="date" type="date" required
              value={form.date} onChange={handleChange}
            />
          </div>
          <div className="events-form__group">
            <label htmlFor="ev-guests">Guests *</label>
            <input
              id="ev-guests" name="guests" type="number" required min="1"
              placeholder="e.g. 20"
              value={form.guests} onChange={handleChange}
            />
          </div>
          <div className="events-form__group">
            <label htmlFor="ev-type">Event type</label>
            <select
              id="ev-type" name="type"
              value={form.type} onChange={handleChange}
            >
              <option value="">Select one…</option>
              {EVENT_TYPE_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>
          <div className="events-form__group events-form__group--full">
            <label htmlFor="ev-message">Message</label>
            <textarea
              id="ev-message" name="message"
              placeholder="Tell us anything else — theme, dietary needs, special requests…"
              value={form.message} onChange={handleChange}
            />
          </div>
          <div className="events-form__submit events-form__group--full">
            <ActionButton variant="red" arrow={true}>SEND REQUEST</ActionButton>
          </div>
        </form>
      </div>

      {/* Photo grid */}
      <div className="events-photo-grid">
        {[0, 1, 2, 3].map(i => (
          <div className="events-photo-grid__item" key={i}>
            <img
              src={REF + 'friends-sharing.png'}
              alt="Guests enjoying a Nitebite event"
              loading="lazy"
            />
          </div>
        ))}
      </div>

    </main>
  )
}
