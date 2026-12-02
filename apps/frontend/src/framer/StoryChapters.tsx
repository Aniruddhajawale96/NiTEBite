// NITEBITE "Our Story" chapters on a 12-column grid (Lovin-style editorial rows):
// title (cols 1–2) · text (cols 3–7) · photos (cols 9–12).
// Photo compositions rotate per row: small right-aligned · two-photo collage · small left · wide.
// Rows fade up as they scroll into view. Stacks on tablet/phone.
import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Img = { src?: string; srcSet?: string; alt?: string }
type Chapter = {
    title: string
    body: string
    image1?: Img
    image2?: Img
    alt: string
}

const SRC = {
    burger: "https://framerusercontent.com/assets/eDGupxghDtS2Kly3YKFtid0bHc.png",
    woman: "https://framerusercontent.com/assets/BgnBYjeAidFBsGL9vqVm3qhw.png",
    crew: "https://framerusercontent.com/assets/oGxPwNRvvba1XwHsZRNoWKDP48.png",
    cheese: "https://framerusercontent.com/assets/BgnBYjeAidFBsGL9vqVm3qhw.png",
}
const DEF_IMGS: [string, string?][] = [
    [SRC.cheese],
    [SRC.burger, SRC.crew],
    [SRC.crew],
    [SRC.woman],
]
const VARIANTS = ["a", "b", "c", "d"]

const DEF_CHAPTERS: Chapter[] = [
    {
        title: "Smash burgers\nfrom Brooklyn",
        body: "NITEBITE started in 2019 as a weekend pop-up behind a Williamsburg bar — one flat-top, one burger, a line around the block. A year later we opened our first spot on Flavor Street, and the idea stayed the same: a short menu, done properly, served fast.",
        alt: "Close-up of a cheeseburger with melted cheese",
    },
    {
        title: "Menu",
        body: "Every burger starts as a ball of fresh 80/20 chuck, smashed hard on a 400°F flat-top until the edges turn into crispy lace. Real American cheese, pickles, our house sauce and a potato bun baked every morning — no flavor boosters, no shortcuts.\n\nOn the side: crispy chicken, loaded fries, thick shakes and soft-serve. Four burgers, a few sides and drinks — everything you need, nothing you don't.\n\n“We wanted a burger you could eat every day and still get excited about,” says our head chef.",
        alt: "Double smash burger on a tray",
    },
    {
        title: "Interior",
        body: "Red booths, black-and-white tiles and a neon sign that hums a little. NITEBITE is built to feel like the diner you grew up in — loud music, quick service and an open counter where you can watch the patties hit the steel.",
        alt: "Friends sharing burgers in the NITEBITE dining room",
    },
    {
        title: "The crew",
        body: "Our cooks, cashiers and dishwashers are the reason people come back. We pay above the neighborhood average, share the tips with the whole team and promote from the line first. Good burgers come from people who like their job — and it shows in every bite.",
        alt: "NITEBITE regular biting into a burger",
    },
]

type Props = {
    chapters: Chapter[]
    sidePadding: number
    gutter: number
    rowGap: number
    background: string
    ink: string
    red: string
    style?: React.CSSProperties
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Oswald:wght@300;400&display=swap');
.sc { width:100%; container-type:inline-size; box-sizing:border-box; font-family:"Oswald",sans-serif; padding:clamp(48px,6cqw,96px) var(--pad); }
.sc * { box-sizing:border-box; }
.sc__list { display:flex; flex-direction:column; gap:var(--rowgap); }
.sc__row { display:grid; grid-template-columns:repeat(12,minmax(0,1fr)); column-gap:var(--gutter); align-items:start; opacity:0; transform:translateY(32px); transition:opacity .7s ease-out, transform .8s cubic-bezier(.22,1,.36,1); }
.sc__row.is-in { opacity:1; transform:none; }
.sc__title { grid-column:1 / span 2; margin:0; font-family:"Bowlby One SC",sans-serif; font-weight:400; font-size:clamp(22px,2cqw,32px); line-height:1.05; letter-spacing:-0.03em; text-transform:uppercase; white-space:pre-line; }
.sc__body { grid-column:3 / span 5; display:flex; flex-direction:column; gap:14px; }
.sc__body p { margin:0; font-weight:400; font-size:clamp(15px,1.15cqw,18px); line-height:1.45; }
.sc__media { grid-column:9 / span 4; position:relative; }
.sc__ph { overflow:hidden; border-radius:12px; background:rgba(0,0,0,.06); }
.sc__img { display:block; width:100%; height:100%; object-fit:cover; transition:transform .5s cubic-bezier(.22,1,.36,1); }
.sc__ph:hover .sc__img { transform:scale(1.04); }
/* a: small photo, right-aligned */
.sc__media--a .sc__ph { width:62%; margin-left:auto; aspect-ratio:2/1.05; }
/* b: tall narrow photo (lower) + photo (upper right) */
.sc__media--b { display:grid; grid-template-columns:.57fr 1fr; gap:var(--gutter); align-items:start; padding-right:12%; }
.sc__media--b .sc__ph:first-child { aspect-ratio:1/2.08; margin-top:40%; }
.sc__media--b .sc__ph:last-child { aspect-ratio:1/1.02; }
/* c: small photo, left-aligned */
.sc__media--c .sc__ph { width:50%; aspect-ratio:1.38/1; }
/* d: wide photo */
.sc__media--d .sc__ph { width:100%; aspect-ratio:2.45/1; }
@media (prefers-reduced-motion: reduce) { .sc__row { opacity:1; transform:none; transition:none; } }
@container (max-width: 1100px) {
  .sc__title { grid-column:1 / span 3; }
  .sc__body { grid-column:4 / span 9; }
  .sc__media { grid-column:4 / span 9; margin-top:32px; }
}
@container (max-width: 760px) {
  .sc { padding:56px 20px; }
  .sc__row { grid-template-columns:1fr; row-gap:18px; }
  .sc__title, .sc__body, .sc__media { grid-column:1 / -1; }
  .sc__media { margin-top:10px; }
  .sc__media--a .sc__ph, .sc__media--c .sc__ph { width:100%; margin-left:0; aspect-ratio:3/2; }
  .sc__media--b { padding-right:0; }
}
`

function Row({ c, i }: { c: Chapter; i: number }) {
    const ref = useRef<HTMLDivElement>(null)
    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [inView, setInView] = useState(isCanvas)
    useEffect(() => {
        const el = ref.current
        if (!el || isCanvas || typeof IntersectionObserver === "undefined") {
            setInView(true)
            return
        }
        const io = new IntersectionObserver(
            ([e]) => {
                if (e.isIntersecting) {
                    setInView(true)
                    io.disconnect()
                }
            },
            { threshold: 0.15 }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [isCanvas])

    const def = DEF_IMGS[i % DEF_IMGS.length]
    const src1 = c.image1?.src || def[0]
    const src2 = c.image2?.src || (c.image1?.src ? undefined : def[1])
    const two = Boolean(src2)
    let v = VARIANTS[i % VARIANTS.length]
    if (two) v = "b"
    else if (v === "b") v = "d"
    const paras = (c.body || "").split(/\n\s*\n/).filter(Boolean)

    return (
        <div ref={ref} className={"sc__row" + (inView ? " is-in" : "")}>
            <h2 className="sc__title">{c.title}</h2>
            <div className="sc__body">
                {paras.map((p, k) => (
                    <p key={k}>{p}</p>
                ))}
            </div>
            {src1 ? (
                <div className={"sc__media sc__media--" + v}>
                    {two ? (
                        <>
                            <div className="sc__ph">
                                <img
                                    className="sc__img"
                                    src={src2}
                                    srcSet={c.image2?.srcSet}
                                    alt=""
                                    loading="lazy"
                                />
                            </div>
                            <div className="sc__ph">
                                <img
                                    className="sc__img"
                                    src={src1}
                                    srcSet={c.image1?.srcSet}
                                    alt={c.alt}
                                    loading="lazy"
                                />
                            </div>
                        </>
                    ) : (
                        <div className="sc__ph">
                            <img
                                className="sc__img"
                                src={src1}
                                srcSet={c.image1?.srcSet}
                                alt={c.alt}
                                loading="lazy"
                            />
                        </div>
                    )}
                </div>
            ) : null}
        </div>
    )
}

/**
 * NITEBITE Story Chapters
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 1400
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function StoryChapters(props: Props) {
    const {
        chapters = DEF_CHAPTERS,
        sidePadding = 48,
        gutter = 24,
        rowGap = 112,
        background = "#FAF3E6",
        ink = "#111111",
        red = "#DA0711",
        style,
    } = props
    const list = chapters && chapters.length ? chapters : DEF_CHAPTERS
    return (
        <section
            className="sc"
            style={
                {
                    ...style,
                    background,
                    color: ink,
                    "--pad": `${sidePadding}px`,
                    "--gutter": `${gutter}px`,
                    "--rowgap": `${rowGap}px`,
                    "--red": red,
                } as React.CSSProperties
            }
        >
            <style>{CSS}</style>
            <div className="sc__list">
                {list.map((c, i) => (
                    <Row key={i} c={c} i={i} />
                ))}
            </div>
        </section>
    )
}

addPropertyControls(StoryChapters, {
    chapters: {
        type: ControlType.Array,
        title: "Chapters",
        maxCount: 8,
        control: {
            type: ControlType.Object,
            controls: {
                title: {
                    type: ControlType.String,
                    title: "Title",
                    displayTextArea: true,
                    defaultValue: "Menu",
                },
                body: {
                    type: ControlType.String,
                    title: "Text",
                    displayTextArea: true,
                    defaultValue:
                        "Write a few sentences here. Leave an empty line between paragraphs.",
                },
                image1: { type: ControlType.ResponsiveImage, title: "Photo 1" },
                image2: {
                    type: ControlType.ResponsiveImage,
                    title: "Photo 2",
                    description: "Optional — adds a second photo as a collage",
                },
                alt: {
                    type: ControlType.String,
                    title: "Photo Alt",
                    defaultValue: "",
                },
            },
        },
        defaultValue: DEF_CHAPTERS,
    },
    rowGap: {
        type: ControlType.Number,
        title: "Row Gap",
        defaultValue: 112,
        min: 32,
        max: 240,
        unit: "px",
    },
    sidePadding: {
        type: ControlType.Number,
        title: "Side Padding",
        defaultValue: 48,
        min: 0,
        max: 160,
        unit: "px",
    },
    gutter: {
        type: ControlType.Number,
        title: "Column Gap",
        defaultValue: 24,
        min: 0,
        max: 64,
        unit: "px",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#111111" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
} as any)
