import React from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'
import '../styles/contact.css'

const REF = '/assets/reference/'

export default function Contact() {
  return (
    <main className="contact-page">

      {/* Hero */}
      <div className="contact-hero">
        <span className="contact-hero__kicker">CONTACT</span>
        <h1 className="contact-hero__title">COME HUNGRY.<br />LEAVE HAPPY.</h1>
        <p className="contact-hero__subtitle">
          Walk in, call ahead or drop us a line. Big group or private party?
          Tell us and we will save you the long table.
        </p>
      </div>

      {/* Info cards */}
      <div className="contact-cards">
        <div className="contact-card">
          <h2 className="contact-card__heading">VISIT US</h2>
          <div className="contact-card__body">
            <span className="contact-card__label">Address</span>
            <span>123 Flavor Street</span>
            <span>Your City — Placeholder</span>
            <span style={{ marginTop: '8px', display: 'block' }}>
              Please contact us to confirm the full address.
            </span>
          </div>
        </div>

        <div className="contact-card">
          <h2 className="contact-card__heading">OPENING HOURS</h2>
          <div className="contact-card__body">
            <span className="contact-card__label">Weekdays</span>
            <span>Mon – Thu: 11:00 – 22:00</span>
            <span style={{ marginTop: '8px', display: 'block' }} className="contact-card__label">Weekends</span>
            <span>Fri – Sat: 11:00 – 00:00</span>
            <span>Sun: 12:00 – 21:00</span>
            <span style={{ marginTop: '8px', display: 'block', opacity: 0.7, fontSize: '13px' }}>
              Placeholder hours — confirm before visiting.
            </span>
          </div>
        </div>

        <div className="contact-card">
          <h2 className="contact-card__heading">SAY HELLO</h2>
          <div className="contact-card__body">
            <span className="contact-card__label">Phone</span>
            <span>+00 000 000 0000</span>
            <span style={{ marginTop: '8px', display: 'block' }} className="contact-card__label">Email</span>
            <span>hello@nitebite.example</span>
            <span style={{ marginTop: '8px', display: 'block', opacity: 0.7, fontSize: '13px' }}>
              Placeholder details — replace before publishing.
            </span>
          </div>
        </div>
      </div>

      {/* Photo */}
      <div className="contact-photo">
        <div className="contact-photo__inner">
          <img
            src={REF + 'friends-sharing.png'}
            alt="Friends enjoying a meal at Nitebite"
            loading="lazy"
          />
        </div>
      </div>

      {/* CTA Banner */}
      <div className="contact-cta">
        <div className="contact-cta__inner">
          <span className="contact-cta__kicker">PRIVATE EVENTS</span>
          <h2 className="contact-cta__heading">PLANNING A PARTY?</h2>
          <p className="contact-cta__body">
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
