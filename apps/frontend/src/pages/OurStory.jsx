import React from 'react'
import '../styles/our-story.css'

const REF = '/assets/reference/'

const BADGES = [
  { label: 'MAGGI',  bg: '#DA0711', fg: '#FAF3E6', cls: 'story-manifesto__badge--maggi'  },
  { label: 'FRIES',  bg: '#FFCA3A', fg: '#111111', cls: 'story-manifesto__badge--fries'  },
  { label: 'CHEESY', bg: '#FFCA3A', fg: '#111111', cls: 'story-manifesto__badge--cheesy' },
  { label: 'SPICY',  bg: '#111111', fg: '#FAF3E6', cls: 'story-manifesto__badge--spicy'  },
]

const CHAPTERS = [
  {
    num: '01',
    heading: 'COMFORT FOOD. BIG FLAVOR.',
    body: 'Nitebite is all about the food you crave: a hot bowl of Maggi, a tray of golden fries and your favourite people around the table. Familiar flavors, turned all the way up.',
    image: REF + 'classic-masala-maggi.png',
    alt: 'A bowl of Classic Masala Maggi',
  },
  {
    num: '02',
    heading: 'THE MENU',
    body: 'Keep it classic with masala Maggi, go creamy with cheese and corn, or turn up the heat with Schezwan, peri peri and chilli garlic. Add crispy fries, from simply salted to fully loaded. Pick your favourite. Come back for the rest.',
    image: REF + 'maggi-fries.png',
    alt: 'Maggi and crispy fries close-up',
  },
  {
    num: '03',
    heading: 'YOUR KIND OF PLACE',
    body: 'Red bowls, loud conversations and the smell of something good on the stove. Settle in with your crew, pass the fries and make yourself at home.',
    image: REF + 'friends-sharing.png',
    alt: 'Friends sharing a meal at Nitebite',
  },
  {
    num: '04',
    heading: 'MADE WITH CARE',
    body: 'Good comfort food starts with attention to the little things: noodles cooked just right, fries served crisp and toppings in every bite. Simple food. Big smiles.',
    image: REF + 'loaded-fries.png',
    alt: 'A tray of loaded fries',
  },
]

export default function OurStory() {
  return (
    <main>
      {/* Full-width banner */}
      <div className="story-banner">
        <img
          src={REF + 'maggi-fries.png'}
          alt="Maggi and fries — Nitebite comfort food"
          loading="eager"
        />
        <h1 className="story-banner__title">OUR STORY</h1>
      </div>

      {/* Manifesto quote */}
      <section className="story-manifesto" aria-label="Our manifesto">
        <div className="story-manifesto__body">
          <div className="story-manifesto__stickers" aria-hidden="true">
            {BADGES.map(b => (
              <div key={b.label} className={`story-manifesto__badge ${b.cls}`}>
                <div
                  className="story-manifesto__badge-inner"
                  style={{ background: b.bg, color: b.fg }}
                >
                  {b.label}
                </div>
              </div>
            ))}
          </div>
          <p className="story-manifesto__quote">
            "HOT FOOD. LOUD FLAVORS. <em>THE CREW</em> AROUND THE TABLE. THAT IS WHAT NITEBITE IS ABOUT."
          </p>
        </div>
      </section>

      {/* Chapter rows */}
      <div className="story-chapters">
        {CHAPTERS.map(ch => (
          <div className="story-chapter" key={ch.num}>
            <div className="story-chapter__text">
              <span className="story-chapter__num">{ch.num}</span>
              <h2 className="story-chapter__heading">{ch.heading}</h2>
              <p className="story-chapter__body">{ch.body}</p>
            </div>
            <div className="story-chapter__photo">
              <img src={ch.image} alt={ch.alt} loading="lazy" />
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
