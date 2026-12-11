const REF = '/assets/reference/'

interface StoryBadge {
  label: string
  badgeClass: string
  pos: string
}

interface StoryChapter {
  num: string
  heading: string
  body: string
  image: string
  alt: string
}

const BADGES: StoryBadge[] = [
  {
    label: 'MAGGI',
    badgeClass: 'bg-nb-red text-cream',
    pos: 'left-[-24%] top-[-20%] -rotate-[10deg] animate-story-float-neg',
  },
  {
    label: 'FRIES',
    badgeClass: 'bg-mustard text-ink',
    pos: 'right-[-24%] top-[-8%] rotate-[8deg] animate-story-float-pos [animation-delay:-2s]',
  },
  {
    label: 'CHEESY',
    badgeClass: 'bg-mustard text-ink',
    pos: 'left-[-20%] top-[58%] rotate-[7deg] animate-story-float-cheesy [animation-delay:-1.2s]',
  },
  {
    label: 'SPICY',
    badgeClass: 'bg-ink text-cream',
    pos: 'right-[-22%] top-[66%] -rotate-[9deg] animate-story-float-spicy [animation-delay:-0.5s]',
  },
]

const CHAPTERS: StoryChapter[] = [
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
      <div className="relative h-[300px] w-full overflow-hidden bg-ink">
        <img
          src={REF + 'maggi-fries.png'}
          alt="Maggi and fries — Nitebite comfort food"
          loading="eager"
          className="block h-full w-full object-cover opacity-55"
        />
        <h1 className="absolute inset-0 m-0 flex items-center justify-center font-brand text-[clamp(48px,7vw,96px)] font-normal leading-none tracking-[-0.03em] text-white uppercase">
          OUR STORY
        </h1>
      </div>

      {/* Manifesto quote */}
      <section
        className="@container overflow-hidden bg-cream px-8 py-[clamp(64px,8vw,120px)] max-[760px]:px-5"
        aria-label="Our manifesto"
      >
        <div className="relative mx-auto w-[min(66%,900px)] max-[1000px]:mx-5 max-[1000px]:w-auto">
          <div
            className="pointer-events-none absolute inset-0 max-[1000px]:static max-[1000px]:mb-6 max-[1000px]:flex max-[1000px]:flex-wrap max-[1000px]:justify-center max-[1000px]:gap-2"
            aria-hidden="true"
          >
            {BADGES.map((b) => (
              <div
                key={b.label}
                className={`absolute w-[clamp(80px,9cqw,136px)] motion-reduce:animate-none max-[1000px]:relative max-[1000px]:top-auto! max-[1000px]:right-auto! max-[1000px]:left-auto! max-[1000px]:w-[clamp(72px,14cqw,108px)] max-[1000px]:rotate-0! max-[1000px]:animate-none! ${b.pos}`}
              >
                <div
                  className={`flex aspect-[1.5/1] w-full items-center justify-center rounded-full font-body text-[clamp(10px,1cqw,16px)] font-bold leading-none tracking-[0.05em] uppercase ${b.badgeClass}`}
                >
                  {b.label}
                </div>
              </div>
            ))}
          </div>
          <p className="m-0 text-center font-brand text-[clamp(28px,3.6cqw,52px)] font-normal leading-[1.08] tracking-[-0.03em] text-ink uppercase">
            &ldquo;HOT FOOD. LOUD FLAVORS. <em className="not-italic text-nb-red">THE CREW</em> AROUND THE TABLE. THAT IS WHAT NITEBITE IS ABOUT.&rdquo;
          </p>
        </div>
      </section>

      {/* Chapter rows */}
      <div className="bg-cream pb-[clamp(64px,8vw,112px)]">
        {CHAPTERS.map((ch, idx) => (
          <div
            key={ch.num}
            className={`mx-auto grid max-w-[1440px] grid-cols-2 items-center gap-[clamp(32px,4vw,80px)] px-8 py-[clamp(48px,6vw,80px)] max-[760px]:grid-cols-1 max-[760px]:gap-6 max-[760px]:px-5 ${
              idx === 0 ? '' : 'border-t border-black/[0.08]'
            }`}
          >
            <div className="flex flex-col gap-5">
              <span className="font-body text-[13px] font-bold leading-none tracking-[0.1em] text-muted uppercase">
                {ch.num}
              </span>
              <h2 className="m-0 font-brand text-[clamp(28px,3.5vw,52px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
                {ch.heading}
              </h2>
              <p className="m-0 max-w-[480px] font-body text-[clamp(16px,1.4vw,20px)] font-light leading-[1.55] text-ink max-[760px]:max-w-full">
                {ch.body}
              </p>
            </div>
            <div className="group aspect-[4/3] overflow-hidden rounded-[20px] bg-card max-[760px]:order-[-1] max-[760px]:aspect-video">
              <img
                src={ch.image}
                alt={ch.alt}
                loading="lazy"
                className="block h-full w-full object-cover transition-transform duration-400 ease-in-out group-hover:scale-[1.03] motion-reduce:transition-none"
              />
            </div>
          </div>
        ))}
      </div>
    </main>
  )
}
