interface LegalSection {
  heading: string
  body: string
}

const SECTIONS: LegalSection[] = [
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
      <div className="mx-auto max-w-[1440px] bg-cream px-8 pt-[clamp(64px,8vw,112px)] pb-[clamp(80px,10vw,140px)] max-[760px]:px-5">
        <span className="mb-5 block font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          LEGAL
        </span>
        <h1 className="m-0 mb-4 font-brand text-[clamp(40px,5.5vw,80px)] font-normal leading-none tracking-[-0.04em] text-ink uppercase">
          PRIVACY POLICY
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
