import { ActionButton } from '../components/ui/ReferenceComponents'

interface StepItem {
  label: string
  text: string
}

interface InstructionStep {
  num: string
  heading: string
  items: StepItem[]
  cta: { label: string; href: string } | null
}

const STEPS: InstructionStep[] = [
  {
    num: 'STEP 01',
    heading: 'EDIT CONTENT.',
    items: [
      { label: 'Texts', text: 'double-click any text on the canvas to edit it.' },
      { label: 'Images', text: 'select an image and swap it in the Fill section.' },
      { label: 'Menu', text: 'update item names, prices, photos and categories.' },
      { label: 'Header & footer', text: 'select the component and update links and details in the right panel.' },
    ],
    cta: null,
  },
  {
    num: 'STEP 02',
    heading: 'CUSTOMIZE STYLE.',
    items: [
      { label: 'Colors', text: 'open Assets → Colors and edit Color/Red, Color/Cream, Color/Ink and Color/Mustard.' },
      { label: 'Fonts', text: 'open Assets → Text Styles. Headlines use Bowlby One SC, body uses Oswald.' },
      { label: 'Coded parts', text: 'the header, footer and buttons have their own color controls in the right panel.' },
    ],
    cta: null,
  },
  {
    num: 'STEP 03',
    heading: 'PUBLISH ON YOUR DOMAIN.',
    items: [
      { label: 'Free', text: 'hit Publish to put your site live on a free address.' },
      { label: 'Your domain', text: 'a custom domain requires a paid site plan — pick a plan then add your domain in Site Settings → Domains.' },
    ],
    cta: { label: 'SEE PLANS →', href: '#' },
  },
]

export default function Instructions() {
  return (
    <main>
      <div className="mx-auto max-w-[1440px] bg-cream px-8 py-[clamp(64px,8vw,112px)] max-[760px]:px-5">
        <span className="mb-5 block text-center font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          GET STARTED
        </span>
        <h1 className="m-0 mb-4 text-center font-brand text-[clamp(40px,5.5vw,80px)] font-normal leading-none tracking-[-0.04em] text-ink uppercase">
          LAUNCH IN 3 STEPS.
        </h1>
        <p className="mx-auto mt-0 mb-14 max-w-[540px] text-center font-body text-[clamp(16px,1.4vw,20px)] font-light leading-[1.5] text-muted">
          Thanks for using Nitebite! Here is how to get your site live.
        </p>

        <div className="mb-8 grid grid-cols-3 gap-5 max-[1000px]:grid-cols-1 max-[1000px]:gap-4">
          {STEPS.map((step) => (
            <div
              className="flex flex-col gap-5 rounded-[16px] bg-card p-8 max-[760px]:px-5 max-[760px]:py-6"
              key={step.num}
            >
              <span className="font-body text-[13px] font-bold leading-none tracking-[0.1em] text-muted uppercase">
                {step.num}
              </span>
              <h2 className="m-0 font-brand text-[clamp(22px,2.2vw,32px)] font-normal leading-[1.05] tracking-[-0.02em] text-ink uppercase">
                {step.heading}
              </h2>
              <ul className="m-0 flex list-disc flex-col gap-[10px] pl-5">
                {step.items.map((item, i) => (
                  <li key={i} className="font-body text-[15px] font-normal leading-[1.5] text-ink">
                    <strong className="font-semibold">{item.label}:</strong> {item.text}
                  </li>
                ))}
              </ul>
              {step.cta && (
                <div className="mt-auto">
                  <ActionButton href={step.cta.href} variant="red" arrow={false}>
                    {step.cta.label}
                  </ActionButton>
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="mx-auto max-w-[640px] rounded-[12px] bg-card px-7 py-5 text-center font-body text-[15px] font-medium leading-[1.5] text-muted">
          <strong className="text-nb-red">Important:</strong> Delete this page before publishing.
        </div>
      </div>
    </main>
  )
}
