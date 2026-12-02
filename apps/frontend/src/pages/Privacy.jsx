import React from 'react'
import '../styles/legal.css'

const SECTIONS = [
  {
    heading: 'WHAT WE COLLECT',
    body: 'When you send an event request, join our newsletter or contact us, we receive the details you enter: usually your name, email, phone number and message. We also receive basic, anonymous usage data from our website host.',
  },
  {
    heading: 'HOW WE USE IT',
    body: 'We use your details only to reply to you, handle your booking or send the newsletter you signed up for. We never sell your information.',
  },
  {
    heading: 'ORDERS AND DELIVERY',
    body: 'Online orders are placed with our delivery partners. Their own privacy policies apply to anything you share with them.',
  },
  {
    heading: 'COOKIES AND ANALYTICS',
    body: 'This site may use cookies and privacy-friendly analytics to understand which pages are visited. You can block cookies in your browser settings.',
  },
  {
    heading: 'YOUR CHOICES',
    body: 'You can unsubscribe from emails at any time with the link in every newsletter, or ask us to update or delete your details.',
  },
  {
    heading: 'CONTACT',
    body: 'Questions about privacy? Email us or visit us at our location.',
  },
]

export default function Privacy() {
  return (
    <main>
      <div className="legal-page">
        <span className="legal-page__kicker">LEGAL</span>
        <h1 className="legal-page__title">PRIVACY POLICY</h1>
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
