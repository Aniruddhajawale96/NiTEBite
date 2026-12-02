// NITEBITE manifesto block: a giant scroll-driven marquee line, then a centered manifesto quote
// whose words light up as you scroll, with stickers (BURGERS, FRIES…).
// Sticker style: "Badge" — oval sticker with a cream rim and brush lettering (like the NEW sticker);
// "Blob" — flat organic blob.
// Sticker layout: "Sides" — floating left/right of the quote (row above the quote on tablet/phone);
// "Scattered" — scattered behind the text.
// Stickers pop in, float and wiggle on hover. Everything is editable in the properties panel.
import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Sticker = { label: string; color: string; textColor: string }

// Order = spots: 1 left-top, 2 right-top, 3 left-bottom, 4 right-bottom.
const DEF_STICKERS: Sticker[] = [
    { label: "BURGERS", color: "#DA0711", textColor: "#FAF3E6" },
    { label: "SMASHED", color: "#FFD21F", textColor: "#111111" },
    { label: "FRIES", color: "#FFD21F", textColor: "#111111" },
    { label: "SHAKES", color: "#111111", textColor: "#FAF3E6" },
]
// Sticker spots relative to the quote box (left %, top %, rotation deg).
const SPOTS_SIDES = [
    { x: -21, y: -24, r: -10 },
    { x: 104, y: -10, r: 8 },
    { x: -17, y: 60, r: 7 },
    { x: 106, y: 68, r: -9 },
    { x: -24, y: 126, r: 5 },
    { x: 110, y: 130, r: -6 },
]
const SPOTS_SCATTER = [
    { x: 6, y: -22, r: -12 },
    { x: 80, y: 22, r: -8 },
    { x: 25, y: 48, r: 10 },
    { x: 58, y: 88, r: 9 },
    { x: -4, y: 70, r: 6 },
    { x: 92, y: 74, r: -12 },
]
const BLOBS = [
    "M50 4C67 2 85 8 93 21C100 32 97 47 91 57C84 68 69 75 51 74C33 74 15 70 7 57C0 46 3 30 11 19C20 8 34 5 50 4Z",
    "M46 3C63 0 84 5 94 18C101 28 99 45 92 56C84 68 66 76 47 74C29 73 12 67 5 54C-1 42 4 26 13 16C22 7 33 4 46 3Z",
    "M52 5C70 4 87 11 94 24C100 36 96 50 88 60C79 70 63 75 46 73C28 71 11 65 5 52C0 40 5 25 14 16C24 7 37 5 52 5Z",
]
const ARROW =
    "M19.55 10.31l-.75.75a1.27 1.27 0 0 0 0 1.81l4.84 4.87H8.26C7.56 17.74 7 18.24 7 18.94V20c0 .7.56 1.33 1.26 1.33H23.7l-4.9 4.86a1.24 1.24 0 0 0 0 1.75l.75.75c.49.49 1.29.49 1.78 0l8.3-8.3c.24-.24.37-.56.37-.9 0-.34-.13-.65-.37-.89l-8.3-8.3a1.26 1.26 0 0 0-1.78 0z"

type Props = {
    marqueeItems: string[]
    showMarquee: boolean
    quote: string
    badges: Sticker[]
    stickerStyle: string
    stickerLayout: string
    linkLabel: string
    link: string
    reveal: boolean
    background: string
    ink: string
    red: string
    star: string
    rim: string
    style?: React.CSSProperties
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=League+Gothic&family=Knewave&family=Oswald:wght@600;700&display=swap');
.ms { position:relative; width:100%; container-type:inline-size; overflow:hidden; box-sizing:border-box; font-family:"Oswald",sans-serif; padding:clamp(56px,7cqw,112px) 0 clamp(72px,8cqw,128px); }
.ms * { box-sizing:border-box; }
.ms__marquee { white-space:nowrap; overflow:hidden; margin-bottom:clamp(56px,6cqw,96px); }
.ms__track { display:inline-flex; align-items:center; will-change:transform; }
.ms__word { font-family:"League Gothic",sans-serif; font-size:clamp(84px,13.5cqw,240px); line-height:.9; text-transform:uppercase; padding:0 .12em; }
.ms__star { color:var(--star); font-size:clamp(40px,6cqw,110px); line-height:1; padding:0 .18em; transform:translateY(-.06em); }
.ms__wrap { position:relative; width:min(68%, 980px); margin:0 auto; }
.ms--scatter .ms__wrap { width:min(76%, 1040px); }
.ms__stk { position:absolute; inset:0; pointer-events:none; }
.ms__quote { position:relative; z-index:2; margin:0; text-align:center; font-weight:600; text-transform:uppercase; font-size:clamp(20px,2.15cqw,34px); line-height:1.28; letter-spacing:.005em; white-space:pre-line; }
.ms--scatter .ms__quote { pointer-events:none; }
.ms__w { transition:opacity .35s ease-out; }
.ms__st { position:absolute; z-index:1; width:clamp(84px,9cqw,140px); transform:rotate(var(--r)); pointer-events:auto; }
.ms--badge .ms__st { width:clamp(112px,11.4cqw,168px); }
.ms--scatter .ms__st { width:clamp(78px,8.2cqw,128px); }
.ms--scatter.ms--badge .ms__st { width:clamp(100px,10cqw,150px); }
.ms__pop { opacity:0; transform:scale(.3) rotate(-20deg); transition:opacity .3s ease-out, transform .55s cubic-bezier(.34,1.56,.64,1); transition-delay:var(--d); }
.ms.is-in .ms__pop { opacity:1; transform:none; }
.ms__float { animation:ms-float var(--fd) ease-in-out infinite; animation-delay:var(--fdl); }
.ms__blob { position:relative; display:block; transition:transform .25s cubic-bezier(.34,1.56,.64,1); cursor:default; container-type:inline-size; }
.ms__blob:hover { transform:scale(1.12) rotate(-6deg); }
.ms__blob svg { display:block; width:100%; height:auto; overflow:visible; }
.ms__blob span { position:absolute; inset:0; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:clamp(11px,1.1cqw,17px); letter-spacing:.05em; text-transform:uppercase; }
/* badge: oval with a cream rim + brush lettering and a swoosh, like the NEW sticker */
.ms--badge .ms__blob svg { filter:drop-shadow(0 8px 12px rgba(0,0,0,.16)) drop-shadow(0 1px 2px rgba(0,0,0,.12)); }
.ms--badge .ms__blob span { font-family:"Knewave",cursive; font-weight:400; font-size:17cqw; letter-spacing:.01em; line-height:1; padding-bottom:9%; transform:rotate(-6deg) skewX(-6deg); }
/* CTA: same outline pill as the other NITEBITE buttons (red rim, red arrow, fills red on hover) */
.ms__cta { position:relative; z-index:2; display:flex; justify-content:center; margin-top:clamp(40px,4cqw,64px); }
.ms__cta a { display:inline-flex; align-items:center; gap:10px; height:52px; padding:0 20px 0 26px; border:2px solid var(--red); border-radius:999px; color:var(--ink); background:transparent; text-decoration:none; font-family:"Oswald",sans-serif; font-weight:600; font-size:17px; line-height:1; white-space:nowrap; cursor:pointer; transition:background .18s ease-out, color .18s ease-out, transform .1s ease-out; }
.ms__cta a svg { display:block; color:var(--red); transition:transform .18s ease-out, color .18s ease-out; }
.ms__cta a:hover { background:var(--red); color:var(--bg); }
.ms__cta a:hover svg { color:var(--bg); transform:translateX(4px); }
.ms__cta a:active { transform:scale(.97); }
.ms__cta a:focus-visible { outline:2px solid var(--ink); outline-offset:3px; }
@keyframes ms-float { 0%,100% { transform:translateY(0) rotate(0) } 50% { transform:translateY(-8px) rotate(3deg) } }
@media (prefers-reduced-motion: reduce) {
  .ms__pop { opacity:1; transform:none; transition:none; }
  .ms__float { animation:none; }
  .ms__w { opacity:1 !important; transition:none; }
}
@container (max-width: 1000px) {
  .ms__wrap, .ms--scatter .ms__wrap { width:auto; margin-left:20px; margin-right:20px; }
  .ms--sides .ms__stk { position:static; display:flex; flex-wrap:wrap; justify-content:center; gap:4px 10px; margin-bottom:28px; }
  .ms--sides .ms__st { position:relative !important; left:auto !important; top:auto !important; width:clamp(72px,14cqw,104px); }
  .ms--sides.ms--badge .ms__st { width:clamp(92px,19cqw,128px); }
  .ms--scatter .ms__st { width:clamp(64px,12cqw,96px); }
}
@container (max-width: 600px) {
  .ms__quote { font-size:clamp(18px,5.2cqw,24px); }
  .ms--blob .ms__blob span { font-size:10px; }
}
`

function Badge({ s, i, rim }: { s: Sticker; i: number; rim: string }) {
    // Slightly different oval per sticker so they don't look stamped out.
    const tilt = [0, 3, -2, 2][i % 4]
    return (
        <>
            <svg viewBox="0 0 120 80">
                <g transform={`rotate(${tilt} 60 40)`}>
                    <ellipse cx="60" cy="40" rx="57" ry="37" fill={rim} />
                    <ellipse
                        cx="60"
                        cy="40"
                        rx="51.5"
                        ry="31.5"
                        fill={s.color}
                    />
                    <ellipse
                        cx="60"
                        cy="40"
                        rx="51.5"
                        ry="31.5"
                        fill="url(#msShine)"
                        opacity=".5"
                    />
                </g>
                {/* brush swoosh under the word */}
                <path
                    d="M30 57 C48 53 70 51 93 50"
                    stroke={s.textColor}
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    fill="none"
                />
                <path
                    d="M38 62.5 C54 59.5 70 58 86 57.5"
                    stroke={s.textColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    fill="none"
                    opacity=".9"
                />
            </svg>
            <span style={{ color: s.textColor }}>{s.label}</span>
        </>
    )
}

/**
 * NITEBITE Manifesto Stickers
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 760
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function ManifestoStickers(props: Props) {
    const {
        marqueeItems = ["SMASH BURGERS", "THICK SHAKES", "CRISPY FRIES"],
        showMarquee = true,
        quote = "“We kept it simple: smashed patties, soft potato buns, real american cheese and a menu you can order without thinking. No gimmicks, no shortcuts — just the burger we’d want to eat every single day.”",
        badges = DEF_STICKERS,
        stickerStyle = "badge",
        stickerLayout = "sides",
        linkLabel = "READ OUR STORY",
        link = "/our-story",
        reveal = true,
        background = "#FAF3E6",
        ink = "#111111",
        red = "#DA0711",
        star = "#DA0711",
        rim = "#F4EBDA",
        style,
    } = props

    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const rootRef = useRef<HTMLElement>(null)
    const quoteRef = useRef<HTMLParagraphElement>(null)
    const trackRef = useRef<HTMLDivElement>(null)
    const [inView, setInView] = useState(isCanvas)
    const [p, setP] = useState(reveal && !isCanvas ? 0 : 1)

    // Pop the stickers in once the block enters the viewport.
    useEffect(() => {
        const el = rootRef.current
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
            { threshold: 0.25 }
        )
        io.observe(el)
        return () => io.disconnect()
    }, [isCanvas])

    // Scroll: marquee drifts sideways, quote words light up one by one.
    useEffect(() => {
        if (typeof window === "undefined") return
        const reduced = window.matchMedia?.(
            "(prefers-reduced-motion: reduce)"
        ).matches
        if (isCanvas || reduced) {
            setP(1)
            return
        }
        let raf = 0
        const update = () => {
            raf = 0
            const vh = window.innerHeight
            const track = trackRef.current
            const root = rootRef.current
            if (track && root) {
                const r = root.getBoundingClientRect()
                const shift = (vh - r.top) * 0.45
                track.style.transform = `translate3d(${-shift.toFixed(1)}px,0,0)`
            }
            const q = quoteRef.current
            if (q && reveal) {
                const r = q.getBoundingClientRect()
                const v = (vh * 0.85 - r.top) / (r.height + vh * 0.35)
                setP(Math.max(0, Math.min(1, v)))
            }
        }
        const onScroll = () => {
            if (!raf) raf = requestAnimationFrame(update)
        }
        update()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            if (raf) cancelAnimationFrame(raf)
        }
    }, [isCanvas, reveal])

    const scatter = stickerLayout === "scatter"
    const badge = stickerStyle !== "blob"
    const SPOTS = scatter ? SPOTS_SCATTER : SPOTS_SIDES
    const items =
        marqueeItems && marqueeItems.length ? marqueeItems : ["SMASH BURGERS"]
    const run = (k: number) =>
        items.map((t, i) => (
            <React.Fragment key={`${k}-${i}`}>
                <span className="ms__word">{t}</span>
                <span className="ms__star" aria-hidden="true">
                    ★
                </span>
            </React.Fragment>
        ))
    // Keep paragraph breaks (empty line) while lighting up word by word.
    const paras = quote.split(/\n\s*\n/)
    const total = quote.split(/\s+/).filter(Boolean).length
    let idx = 0
    const list = (badges && badges.length ? badges : DEF_STICKERS).slice(
        0,
        SPOTS.length
    )

    return (
        <section
            ref={rootRef}
            className={
                "ms " +
                (scatter ? "ms--scatter" : "ms--sides") +
                (badge ? " ms--badge" : " ms--blob") +
                (inView ? " is-in" : "")
            }
            style={
                {
                    ...style,
                    background,
                    color: ink,
                    "--ink": ink,
                    "--red": red,
                    "--star": star,
                    "--bg": background,
                } as React.CSSProperties
            }
        >
            <style>{CSS}</style>
            {badge && (
                <svg
                    width="0"
                    height="0"
                    style={{ position: "absolute" }}
                    aria-hidden="true"
                >
                    <defs>
                        <radialGradient id="msShine" cx="35%" cy="25%" r="80%">
                            <stop
                                offset="0"
                                stopColor="#fff"
                                stopOpacity=".35"
                            />
                            <stop
                                offset=".55"
                                stopColor="#fff"
                                stopOpacity="0"
                            />
                            <stop
                                offset="1"
                                stopColor="#000"
                                stopOpacity=".18"
                            />
                        </radialGradient>
                    </defs>
                </svg>
            )}
            {showMarquee && (
                <div className="ms__marquee" aria-label={items.join(", ")}>
                    <div
                        className="ms__track"
                        ref={trackRef}
                        aria-hidden="true"
                    >
                        {run(0)}
                        {run(1)}
                        {run(2)}
                        {run(3)}
                    </div>
                </div>
            )}
            <div className="ms__wrap">
                <div className="ms__stk" aria-hidden="true">
                    {list.map((s, i) => {
                        const spot = SPOTS[i]
                        return (
                            <div
                                key={i}
                                className="ms__st"
                                style={
                                    {
                                        left: `${spot.x}%`,
                                        top: `${spot.y}%`,
                                        "--r": `${spot.r}deg`,
                                        "--d": `${0.15 + i * 0.12}s`,
                                        "--fd": `${4.4 + (i % 3) * 0.7}s`,
                                        "--fdl": `${-i * 0.9}s`,
                                    } as React.CSSProperties
                                }
                            >
                                <div className="ms__pop">
                                    <div className="ms__float">
                                        <div className="ms__blob">
                                            {badge ? (
                                                <Badge s={s} i={i} rim={rim} />
                                            ) : (
                                                <>
                                                    <svg viewBox="0 0 100 78">
                                                        <path
                                                            d={
                                                                BLOBS[
                                                                    i %
                                                                        BLOBS.length
                                                                ]
                                                            }
                                                            fill={s.color}
                                                        />
                                                    </svg>
                                                    <span
                                                        style={{
                                                            color: s.textColor,
                                                        }}
                                                    >
                                                        {s.label}
                                                    </span>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
                <p className="ms__quote" ref={quoteRef} aria-label={quote}>
                    {paras.map((para, pi) => (
                        <React.Fragment key={pi}>
                            {pi > 0 ? "\n\n" : null}
                            {para
                                .split(/\s+/)
                                .filter(Boolean)
                                .map((w) => {
                                    const i = idx++
                                    return (
                                        <React.Fragment key={i}>
                                            <span
                                                className="ms__w"
                                                aria-hidden="true"
                                                style={{
                                                    opacity:
                                                        !reveal ||
                                                        i / total < p * 1.08
                                                            ? 1
                                                            : 0.16,
                                                }}
                                            >
                                                {w}
                                            </span>{" "}
                                        </React.Fragment>
                                    )
                                })}
                        </React.Fragment>
                    ))}
                </p>
            </div>
            {linkLabel ? (
                <div className="ms__cta">
                    <a href={link}>
                        <span>{linkLabel}</span>
                        <svg
                            width="24"
                            height="24"
                            viewBox="0 0 38 38"
                            fill="none"
                            aria-hidden="true"
                        >
                            <path d={ARROW} fill="currentColor" />
                        </svg>
                    </a>
                </div>
            ) : null}
        </section>
    )
}

addPropertyControls(ManifestoStickers, {
    showMarquee: {
        type: ControlType.Boolean,
        title: "Marquee",
        defaultValue: true,
    },
    marqueeItems: {
        type: ControlType.Array,
        title: "Marquee Items",
        control: { type: ControlType.String },
        defaultValue: ["SMASH BURGERS", "THICK SHAKES", "CRISPY FRIES"],
        hidden: (p: any) => !p.showMarquee,
    },
    quote: {
        type: ControlType.String,
        title: "Quote",
        displayTextArea: true,
        defaultValue:
            "“We kept it simple: smashed patties, soft potato buns, real american cheese and a menu you can order without thinking. No gimmicks, no shortcuts — just the burger we’d want to eat every single day.”",
        description: "Empty line = new paragraph",
    },
    reveal: {
        type: ControlType.Boolean,
        title: "Reveal on Scroll",
        defaultValue: true,
    },
    stickerStyle: {
        type: ControlType.Enum,
        title: "Sticker Style",
        options: ["badge", "blob"],
        optionTitles: ["Badge", "Blob"],
        defaultValue: "badge",
        displaySegmentedControl: true,
    },
    stickerLayout: {
        type: ControlType.Enum,
        title: "Stickers Layout",
        options: ["sides", "scatter"],
        optionTitles: ["Sides", "Scattered"],
        defaultValue: "sides",
        displaySegmentedControl: true,
    },
    badges: {
        type: ControlType.Array,
        title: "Stickers",
        maxCount: 6,
        control: {
            type: ControlType.Object,
            controls: {
                label: {
                    type: ControlType.String,
                    title: "Label",
                    defaultValue: "BURGERS",
                },
                color: {
                    type: ControlType.Color,
                    title: "Color",
                    defaultValue: "#DA0711",
                },
                textColor: {
                    type: ControlType.Color,
                    title: "Text",
                    defaultValue: "#FAF3E6",
                },
            },
        },
        defaultValue: DEF_STICKERS,
        description: "Order: left-top, right-top, left-bottom, right-bottom",
    },
    rim: {
        type: ControlType.Color,
        title: "Sticker Rim",
        defaultValue: "#F4EBDA",
        hidden: (p: any) => p.stickerStyle === "blob",
    },
    linkLabel: {
        type: ControlType.String,
        title: "Button Label",
        defaultValue: "READ OUR STORY",
    },
    link: {
        type: ControlType.Link,
        title: "Button Link",
        defaultValue: "/our-story",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#111111" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
    star: {
        type: ControlType.Color,
        title: "Marquee Star",
        defaultValue: "#DA0711",
    },
} as any)
