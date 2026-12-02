import React, { useState } from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'
import '../styles/faq.css'

const QUESTIONS = [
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
    <div className="faq-list">
      {QUESTIONS.map(([q, a], i) => (
        <div className="faq-item" key={q}>
          <button
            className="faq-question"
            aria-expanded={open === i}
            aria-controls={`faq-answer-${i}`}
            onClick={() => setOpen(open === i ? -1 : i)}
          >
            {q}
            <span className={'faq-icon' + (open === i ? ' active' : '')}>
              {open === i ? '×' : '+'}
            </span>
          </button>
          <div
            id={`faq-answer-${i}`}
            hidden={open !== i}
            className="faq-answer"
          >
            {a}
          </div>
        </div>
      ))}
    </div>
  )
}

export default function FAQ() {
  return (
    <main>
      <div className="faq-page">
        <span className="faq-page__kicker">FAQ</span>
        <h1 className="faq-page__title">GOOD QUESTIONS.<br />QUICK ANSWERS.</h1>
        <p className="faq-page__subtitle">
          Ordering, groups, allergens and visiting us — the short version.
        </p>

        <div className="faq-page__list">
          <FAQAccordion />

          <div className="faq-cta">
            <span className="faq-cta__kicker">STILL HUNGRY?</span>
            <h2 className="faq-cta__heading">ASK US ANYTHING.</h2>
            <p className="faq-cta__body">
              Call during opening hours or send us a message — we usually reply the same day.
            </p>
            <ActionButton href="/contact" variant="cream-outline">CONTACT US</ActionButton>
          </div>
        </div>
      </div>
    </main>
  )
}
