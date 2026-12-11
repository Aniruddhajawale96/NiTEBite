interface LegalSection {
  heading: string
  body: string
}

const SECTIONS: LegalSection[] = [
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
      <div className="mx-auto max-w-[1440px] bg-cream px-8 pt-[clamp(64px,8vw,112px)] pb-[clamp(80px,10vw,140px)] max-[760px]:px-5">
        <span className="mb-5 block font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          LEGAL
        </span>
        <h1 className="m-0 mb-4 font-brand text-[clamp(40px,5.5vw,80px)] font-normal leading-none tracking-[-0.04em] text-ink uppercase">
          TERMS OF USE
        </h1>
        <p className="m-0 mb-14 font-body text-[15px] font-normal leading-[1.5] text-muted">
          Last updated. Template text — replace with your own before publishing.
        </p>
        <div className="flex max-w-[760px] flex-col gap-10">
          {SECTIONS.map((s) => (
            <div key={s.heading}>
              <h2 className="m-0 mb-[14px] font-brand text-[clamp(20px,2.2vw,30px)] font-normal leading-none tracking-[-0.02em] text-ink uppercase">
                {s.heading}
              </h2>
              <p className="m-0 font-body text-[clamp(15px,1.2vw,17px)] font-light leading-[1.65] text-ink">
                {s.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}
