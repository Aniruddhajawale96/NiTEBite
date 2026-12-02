import React from 'react'
import { ActionButton } from '../components/ui/ReferenceComponents'
import '../styles/instructions.css'

const STEPS = [
  {
    num: 'STEP 01',
    heading: 'EDIT CONTENT.',
    items: [
      '<strong>Texts:</strong> double-click any text on the canvas to edit it.',
      '<strong>Images:</strong> select an image and swap it in the Fill section.',
      '<strong>Menu:</strong> update item names, prices, photos and categories.',
      '<strong>Header & footer:</strong> select the component and update links and details in the right panel.',
    ],
    cta: null,
  },
  {
    num: 'STEP 02',
    heading: 'CUSTOMIZE STYLE.',
    items: [
      '<strong>Colors:</strong> open Assets → Colors and edit Color/Red, Color/Cream, Color/Ink and Color/Mustard.',
      '<strong>Fonts:</strong> open Assets → Text Styles. Headlines use Bowlby One SC, body uses Oswald.',
      '<strong>Coded parts:</strong> the header, footer and buttons have their own color controls in the right panel.',
    ],
    cta: null,
  },
  {
    num: 'STEP 03',
    heading: 'PUBLISH ON YOUR DOMAIN.',
    items: [
      '<strong>Free:</strong> hit Publish to put your site live on a free address.',
      '<strong>Your domain:</strong> a custom domain requires a paid site plan — pick a plan then add your domain in Site Settings → Domains.',
    ],
    cta: { label: 'SEE PLANS →', href: '#' },
  },
]

export default function Instructions() {
  return (
    <main>
      <div className="instructions-page">
        <span className="instructions-page__kicker">GET STARTED</span>
        <h1 className="instructions-page__title">LAUNCH IN 3 STEPS.</h1>
        <p className="instructions-page__subtitle">
          Thanks for using Nitebite! Here is how to get your site live.
        </p>

        <div className="instructions-steps">
          {STEPS.map(step => (
            <div className="instructions-step" key={step.num}>
              <span className="instructions-step__num">{step.num}</span>
              <h2 className="instructions-step__heading">{step.heading}</h2>
              <ul className="instructions-step__list">
                {step.items.map((item, i) => (
                  <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
                ))}
              </ul>
              {step.cta && (
                <div className="instructions-step__cta">
                  <ActionButton href={step.cta.href} variant="red" arrow={false}>
                    {step.cta.label}
                  </ActionButton>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="instructions-note">
          <strong>Important:</strong> Delete this page before publishing.
        </div>
      </div>
    </main>
  )
}
