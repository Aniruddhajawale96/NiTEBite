import React from 'react'
import '../styles/legal.css'

const SECTIONS = [
  {
    heading: 'USING THIS SITE',
    body: 'By using this website you agree to these terms. Content, photos and the Nitebite brand belong to us and may not be reused without permission.',
  },
  {
    heading: 'MENU AND PRICES',
    body: 'Menu items, prices and opening hours can change. The prices at the counter or in the delivery app at the time of your order apply.',
  },
  {
    heading: 'ORDERS AND DELIVERY',
    body: 'Delivery orders are fulfilled by third-party partners under their own terms, including delivery times, fees and refunds.',
  },
  {
    heading: 'EVENTS AND BOOKINGS',
    body: 'An event request is not a confirmed booking until we confirm it in writing. Deposits, minimum spend and cancellation terms are shared with your quote.',
  },
  {
    heading: 'ALLERGIES',
    body: 'Our kitchen handles common allergens. Tell us about allergies before ordering — we cannot guarantee any item is free from cross-contact.',
  },
  {
    heading: 'CONTACT',
    body: 'Questions about these terms? Email us or visit us at our location.',
  },
]

export default function Terms() {
  return (
    <main>
      <div className="legal-page">
        <span className="legal-page__kicker">LEGAL</span>
        <h1 className="legal-page__title">TERMS OF USE</h1>
        <p className="legal-page__subtitle">
          Last updated. Template text — replace with your own before publishing.
        </p>
        <div className="legal-body">
          {SECTIONS.map(s => (
            <div key={s.heading}>
              <h2 className="legal-section__heading">{s.heading}</h2>
              <p className="legal-section__body">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
