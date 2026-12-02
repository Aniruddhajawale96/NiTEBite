// NITEBITE "Made to be shared" block on a 12-column grid:
// - polaroid stack (centered in cols 1–6, 5% wider than the receipt printer, click to shuffle),
// - title (cols 7–12), receipt printer + body (cols 7–10), actions (cols 7–12).
// The receipt prints as you scroll (live date/time, barcode, PAID stamp).
import * as React from "react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Img = { src?: string; srcSet?: string; alt?: string }
type Line = { qty: string; label: string; mark: string }
type Photo = { image?: Img; caption: string; alt: string }

const DEF_PHOTOS: Photo[] = [
    {
        caption: "first bite, best bite",
        alt: "Woman in a red NITEBITE beanie biting into a cheeseburger",
    },
    { caption: "friday crew", alt: "Friends sharing burgers at a long table" },
    {
        caption: "extra cheese pls",
        alt: "Close-up of a double smash burger with melted cheese",
    },
]
const DEF_SRC = [
    "https://framerusercontent.com/assets/BgnBYjeAidFBsGL9vqVm3qhw.png",
    "https://framerusercontent.com/assets/oGxPwNRvvba1XwHsZRNoWKDP48.png",
    "https://framerusercontent.com/assets/BgnBYjeAidFBsGL9vqVm3qhw.png",
]
const DEF_LINES: Line[] = [
    { qty: "1x", label: "GOOD FOOD", mark: "✓" },
    { qty: "1x", label: "BOLD FLAVORS", mark: "✓" },
    { qty: "1x", label: "PEOPLE YOU LOVE", mark: "✓" },
    { qty: "0x", label: "SHORTCUTS", mark: "—" },
]

type Props = {
    photos: Photo[]
    photoScale: number
    showDots: boolean
    hint: string
    title: string
    storeName: string
    storeAddress: string
    tableLine: string
    lines: Line[]
    totalLabel: string
    totalValue: string
    footer: string
    stamp: string
    body: string
    ctaLabel: string
    ctaLink: string
    scrollPrint: boolean
    sidePadding: number
    gutter: number
    background: string
    paper: string
    ink: string
    red: string
    style?: React.CSSProperties
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Anton&family=Oswald:wght@300;400;600&family=Space+Mono:wght@400;700&family=Permanent+Marker&display=swap');
.rs { position:relative; width:100%; container-type:inline-size; box-sizing:border-box; font-family:"Oswald",sans-serif; overflow:hidden; --pspan:4; }
.rs * { box-sizing:border-box; }
.rs__grid { --col:calc((100cqw - 2 * var(--pad) - 11 * var(--gutter)) / 12); display:grid; grid-template-columns:repeat(12, minmax(0,1fr)); column-gap:var(--gutter); row-gap:0; align-items:start; padding:112px var(--pad); }
/* left: polaroid stack, sized relative to the printer width */
.rs__stackCol { grid-column:1 / span 6; align-self:center; display:flex; flex-direction:column; align-items:center; padding:32px 0 24px; }
.rs__stack { position:relative; width:calc(var(--pscale) * (var(--pspan) * var(--col) + (var(--pspan) - 1) * var(--gutter))); max-width:100%; aspect-ratio:1/1.12; cursor:pointer; -webkit-tap-highlight-color:transparent; }
.rs__pol { position:absolute; inset:0; background:#fff; padding:3.2% 3.2% 15%; box-shadow:0 30px 60px -22px rgba(0,0,0,.4), 0 2px 6px rgba(0,0,0,.08); transition:transform .6s cubic-bezier(.22,1,.36,1); will-change:transform; }
.rs__pol img { display:block; width:100%; height:100%; object-fit:cover; pointer-events:none; user-select:none; }
.rs__pol figcaption { position:absolute; left:0; right:0; bottom:4.2%; text-align:center; font-family:"Permanent Marker",cursive; font-size:clamp(16px,1.7cqw,28px); color:#1b1b1b; transform:rotate(-1.5deg); }
.rs__pol[data-pos="0"] { z-index:3; transform:rotate(-3deg); }
.rs__pol[data-pos="1"] { z-index:2; transform:rotate(5deg) translate(4%,1%); }
.rs__pol[data-pos="2"] { z-index:1; transform:rotate(-8deg) translate(-5%,3%); }
.rs__pol.is-leaving { transform:rotate(-14deg) translate(-70%,-8%) !important; z-index:4; }
.rs__stack:hover .rs__pol[data-pos="0"] { transform:rotate(-1deg) translateY(-6px); }
.rs__tape { position:absolute; width:22%; height:6.5%; background:rgba(255,236,170,.78); box-shadow:0 1px 2px rgba(0,0,0,.1); z-index:5; top:-2.5%; }
.rs__tape--a { left:-4%; transform:rotate(-38deg); } .rs__tape--b { right:-4%; transform:rotate(38deg); }
/* centered controls under the stack, clear of the rotated photos */
.rs__under { display:flex; flex-direction:column; align-items:center; gap:10px; margin-top:clamp(48px,4.4cqw,72px); }
.rs__hint { font-family:"Permanent Marker",cursive; font-size:16px; color:var(--ink); opacity:.55; background:none; border:0; padding:0; cursor:pointer; }
.rs__dots { display:flex; gap:8px; }
.rs__dots button { width:9px; height:9px; padding:0; border:0; border-radius:50%; background:var(--ink); opacity:.2; cursor:pointer; transition:opacity .2s, transform .2s; }
.rs__dots button:hover { opacity:.45; }
.rs__dots button.on { opacity:1; background:var(--red); transform:scale(1.15); }
/* right: subgrid on cols 7–12 */
.rs__side { grid-column:7 / span 6; display:grid; grid-template-columns:repeat(6, minmax(0,1fr)); column-gap:var(--gutter); row-gap:32px; align-content:start; }
.rs__title { grid-column:1 / -1; margin:0; font-family:"Bowlby One SC",sans-serif; font-weight:400; font-size:clamp(36px,4.4cqw,72px); line-height:1; letter-spacing:-0.03em; color:var(--ink); }
.rs__title em { font-style:normal; color:var(--red); }
.rs__printer { grid-column:1 / span var(--pspan); position:relative; }
.rs__slot { position:relative; z-index:3; height:16px; border-radius:8px; background:linear-gradient(#2a2a2a,#111); box-shadow:inset 0 3px 4px rgba(255,255,255,.12), 0 6px 14px -4px rgba(0,0,0,.4); }
.rs__clip { position:relative; overflow:hidden; margin:-8px 12px 0; height:var(--clipH); transition:height .12s linear; }
.rs__receipt { position:absolute; left:0; right:0; bottom:0; background:var(--paper); color:#1b1b1b; font-family:"Space Mono",monospace; font-size:clamp(12px,1.05cqw,15px); line-height:1.75; padding:28px 26px 34px; box-shadow:0 22px 40px -20px rgba(0,0,0,.4); transform:rotate(1deg); transform-origin:top center; -webkit-mask:linear-gradient(#000,#000) top/100% calc(100% - 12px) no-repeat, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom/18px 12px repeat-x; mask:linear-gradient(#000,#000) top/100% calc(100% - 12px) no-repeat, conic-gradient(from -45deg at bottom, #0000, #000 1deg 89deg, #0000 90deg) bottom/18px 12px repeat-x; }
.rs__receipt::before { content:""; position:absolute; inset:0; background:repeating-linear-gradient(0deg, rgba(0,0,0,.018) 0 2px, transparent 2px 4px); pointer-events:none; }
.rs__receipt::after { content:""; position:absolute; right:18px; top:44%; width:90px; height:70px; border-radius:50%; background:radial-gradient(closest-side, rgba(214,160,60,.16), rgba(214,160,60,.07) 60%, transparent); transform:rotate(-20deg); pointer-events:none; }
.rs__center { text-align:center; }
.rs__store { font-weight:700; font-size:1.2em; letter-spacing:.12em; }
.rs__muted { opacity:.6; }
.rs__meta { display:flex; justify-content:space-between; gap:12px; opacity:.7; }
.rs__dash { border:0; border-top:2px dashed rgba(0,0,0,.35); margin:10px 0; }
.rs__line { display:flex; gap:10px; white-space:nowrap; }
.rs__line .q { width:2.4em; flex:none; }
.rs__line .l { flex:1; overflow:hidden; }
.rs__line .l::after { content:" ........................................................"; opacity:.4; }
.rs__line .m { flex:none; font-weight:700; }
.rs__line.is-zero .l, .rs__line.is-zero .q { text-decoration:line-through; text-decoration-color:var(--red); text-decoration-thickness:2px; }
.rs__line.is-zero .m { color:var(--red); }
.rs__total { display:flex; justify-content:space-between; gap:12px; font-weight:700; font-size:1.25em; }
.rs__total span:last-child { color:var(--red); text-align:right; }
.rs__barcode { display:block; width:100%; height:46px; margin:12px 0 4px; }
.rs__stamp { position:absolute; right:18px; top:50%; font-family:"Anton",sans-serif; font-size:1.9em; letter-spacing:.06em; color:var(--red); border:3px solid var(--red); border-radius:6px; padding:2px 12px; transform:rotate(-14deg) scale(1.8); opacity:0; transition:transform .35s cubic-bezier(.34,1.56,.64,1), opacity .2s; mix-blend-mode:multiply; pointer-events:none; }
.rs__stamp.on { opacity:.85; transform:rotate(-14deg) scale(1); }
.rs__body { grid-column:1 / span var(--pspan); margin:0; font-weight:300; font-size:clamp(17px,1.35cqw,20px); line-height:1.5; color:var(--ink); }
.rs__actions { grid-column:1 / -1; display:flex; gap:12px; flex-wrap:wrap; align-items:center; }
.rs__cta { display:inline-flex; align-items:center; gap:10px; min-height:52px; padding:0 26px; border:2px solid var(--ink); border-radius:999px; color:var(--ink); background:transparent; text-decoration:none; font-family:"Oswald",sans-serif; font-weight:600; font-size:17px; cursor:pointer; transition:background .16s ease-out, color .16s ease-out; }
.rs__cta b { transition:transform .16s ease-out; display:inline-block; }
.rs__cta:hover { background:var(--ink); color:var(--bg); }
.rs__cta:hover b { transform:translateX(4px); }
.rs__reprint { border-color:transparent; text-decoration:underline; text-underline-offset:4px; padding:0 8px; }
.rs__reprint:hover { background:transparent; color:var(--red); }
@media (prefers-reduced-motion: reduce) {
  .rs__clip { transition:none; }
  .rs__pol, .rs__stamp { transition:none !important; }
}
@container (max-width: 1100px) {
  .rs { --pspan:5; }
}
@container (max-width: 900px) {
  .rs__grid { grid-template-columns:repeat(4, minmax(0,1fr)); row-gap:72px; padding:72px 20px 80px; }
  .rs__stackCol { grid-column:1 / -1; padding:16px 0 0; }
  .rs__stack { width:min(86%, 520px); }
  .rs__side { grid-column:1 / -1; grid-template-columns:repeat(4, minmax(0,1fr)); }
  .rs__printer, .rs__body { grid-column:1 / -1; }
  .rs__pol figcaption { font-size:clamp(16px,4.4cqw,26px); }
  .rs__under { margin-top:48px; }
}
`

function Barcode({ seed }: { seed: string }) {
    let h = 0
    for (let i = 0; i < seed.length; i++)
        h = (h * 31 + seed.charCodeAt(i)) >>> 0
    const bars: React.ReactNode[] = []
    let x = 0
    for (let i = 0; x < 300; i++) {
        h = (h * 1103515245 + 12345) >>> 0
        const w = 1 + ((h >> 8) % 4)
        const gap = 1 + ((h >> 16) % 3)
        bars.push(
            <rect key={i} x={x} y={0} width={w} height={46} fill="#1b1b1b" />
        )
        x += w + gap
    }
    return (
        <svg
            className="rs__barcode"
            viewBox="0 0 300 46"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            {bars}
        </svg>
    )
}

/**
 * NITEBITE Receipt Story
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 860
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function ReceiptStory(props: Props) {
    const {
        photos = DEF_PHOTOS,
        photoScale = 105,
        showDots = true,
        hint = "click for more ↻",
        title = "MADE TO BE *SHARED*",
        storeName = "NITEBITE",
        storeAddress = "123 FLAVOR ST · BROOKLYN NY",
        tableLine = "TABLE 07 · SERVER: MIKE",
        lines = DEF_LINES,
        totalLabel = "TOTAL",
        totalValue = "A BRIGHTER DAY",
        footer = "THANK YOU · COME HUNGRY",
        stamp = "PAID",
        body = "At NITEBITE, we believe great food brings people together. Insanely good burgers, premium ingredients, bold flavors and a whole lot of love.",
        ctaLabel = "OUR STORY",
        ctaLink = "/our-story",
        scrollPrint = true,
        sidePadding = 32,
        gutter = 24,
        background = "#FAF3E6",
        paper = "#FFFDF8",
        ink = "#111111",
        red = "#DA0711",
        style,
    } = props

    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const rootRef = useRef<HTMLDivElement>(null)
    const receiptRef = useRef<HTMLDivElement>(null)
    const [p, setP] = useState(scrollPrint && !isCanvas ? 0 : 1)
    const [rh, setRh] = useState(0)
    const [order, setOrder] = useState([0, 1, 2])
    const [leaving, setLeaving] = useState<number | null>(null)
    const [now, setNow] = useState<Date | null>(null)

    useEffect(() => {
        setNow(new Date())
        const t = setInterval(() => setNow(new Date()), 30000)
        return () => clearInterval(t)
    }, [])

    // Measure the receipt height (it is absolutely positioned inside the clip).
    useLayoutEffect(() => {
        const el = receiptRef.current
        if (!el) return
        const m = () => setRh(el.offsetHeight)
        m()
        const ro =
            typeof ResizeObserver !== "undefined" ? new ResizeObserver(m) : null
        ro?.observe(el)
        const fonts = (document as any).fonts
        fonts?.ready?.then(m)
        return () => ro?.disconnect()
    }, [])

    // Scroll-scrubbed printing (off on the Framer canvas and for reduced motion).
    useEffect(() => {
        const el = rootRef.current
        if (!el || typeof window === "undefined") return
        if (
            !scrollPrint ||
            isCanvas ||
            window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
        ) {
            setP(1)
            return
        }
        let raf = 0
        const update = () => {
            raf = 0
            const r = el.getBoundingClientRect()
            const vh = window.innerHeight
            const v = (vh * 0.9 - r.top) / (vh * 0.55)
            setP(Math.max(0, Math.min(1, v)))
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
    }, [scrollPrint, isCanvas])

    const reprint = () => {
        const start = performance.now()
        setP(0)
        const step = (t: number) => {
            const v = Math.min(1, (t - start) / 1600)
            setP(1 - Math.pow(1 - v, 3))
            if (v < 1) requestAnimationFrame(step)
        }
        setTimeout(() => requestAnimationFrame(step), 250)
    }

    const shuffle = () => {
        if (leaving !== null) return
        setLeaving(order[0])
        setTimeout(() => {
            setOrder((o) => [...o.slice(1), o[0]])
            setLeaving(null)
        }, 380)
    }
    // Jump straight to a photo (dots).
    const showPhoto = (idx: number) => {
        if (leaving !== null || order[0] === idx) return
        setLeaving(order[0])
        setTimeout(() => {
            setOrder((o) => [idx, ...o.filter((x) => x !== idx)])
            setLeaving(null)
        }, 380)
    }

    const pics = (photos && photos.length ? photos : DEF_PHOTOS).slice(0, 3)
    const items = lines && lines.length ? lines : DEF_LINES
    const titleParts = title
        .split(/(\*[^*]+\*)/g)
        .map((s, i) =>
            s.startsWith("*") && s.endsWith("*") ? (
                <em key={i}>{s.slice(1, -1)}</em>
            ) : (
                <React.Fragment key={i}>{s}</React.Fragment>
            )
        )
    const date = now
        ? now.toLocaleDateString("en-US", {
              month: "2-digit",
              day: "2-digit",
              year: "numeric",
          })
        : "--/--/----"
    const time = now
        ? now.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
          })
        : "--:--"
    // Clip grows with progress; +26px leaves room for the tilt and shadow.
    const clipH = rh ? Math.round(rh * p + 26 * p) : p >= 1 ? undefined : 0

    return (
        <section
            ref={rootRef}
            className="rs"
            style={
                {
                    ...style,
                    background,
                    "--bg": background,
                    "--paper": paper,
                    "--ink": ink,
                    "--red": red,
                    "--pad": `${sidePadding}px`,
                    "--gutter": `${gutter}px`,
                    "--pscale": String(photoScale / 100),
                } as React.CSSProperties
            }
        >
            <style>{CSS}</style>
            <div className="rs__grid">
                <div className="rs__stackCol">
                    <div
                        className="rs__stack"
                        role="button"
                        tabIndex={0}
                        aria-label="Show next photo"
                        onClick={shuffle}
                        onKeyDown={(e) =>
                            (e.key === "Enter" || e.key === " ") &&
                            (e.preventDefault(), shuffle())
                        }
                    >
                        <span className="rs__tape rs__tape--a" />
                        <span className="rs__tape rs__tape--b" />
                        {pics.map((ph, idx) => {
                            const pos = order.indexOf(idx)
                            if (pos < 0) return null
                            return (
                                <figure
                                    key={idx}
                                    className={
                                        "rs__pol" +
                                        (leaving === idx ? " is-leaving" : "")
                                    }
                                    data-pos={pos}
                                    style={{ margin: 0 }}
                                >
                                    <img
                                        src={ph.image?.src || DEF_SRC[idx % 3]}
                                        srcSet={ph.image?.srcSet}
                                        alt={ph.alt}
                                        loading="lazy"
                                        draggable={false}
                                    />
                                    {ph.caption ? (
                                        <figcaption>{ph.caption}</figcaption>
                                    ) : null}
                                </figure>
                            )
                        })}
                    </div>
                    {showDots && pics.length > 1 ? (
                        <div className="rs__under">
                            {hint ? (
                                <button
                                    type="button"
                                    className="rs__hint"
                                    onClick={shuffle}
                                >
                                    {hint}
                                </button>
                            ) : null}
                            <div className="rs__dots">
                                {pics.map((_, i) => (
                                    <button
                                        key={i}
                                        type="button"
                                        aria-label={`Show photo ${i + 1}`}
                                        className={order[0] === i ? "on" : ""}
                                        onClick={() => showPhoto(i)}
                                    />
                                ))}
                            </div>
                        </div>
                    ) : null}
                </div>

                <div className="rs__side">
                    <h2 className="rs__title">{titleParts}</h2>
                    <div className="rs__printer">
                        <div className="rs__slot" aria-hidden="true" />
                        <div
                            className="rs__clip"
                            style={{
                                height:
                                    clipH === undefined ? "auto" : `${clipH}px`,
                            }}
                        >
                            <div
                                ref={receiptRef}
                                className="rs__receipt"
                                style={
                                    clipH === undefined
                                        ? { position: "relative" }
                                        : undefined
                                }
                                role="img"
                                aria-label={`${storeName} receipt: ${items.map((l) => `${l.qty} ${l.label}`).join(", ")}. ${totalLabel}: ${totalValue}.`}
                            >
                                <div className="rs__center rs__store">
                                    {storeName}
                                </div>
                                <div className="rs__center rs__muted">
                                    {storeAddress}
                                </div>
                                <hr className="rs__dash" />
                                <div className="rs__meta">
                                    <span>{date}</span>
                                    <span>{time}</span>
                                </div>
                                <div className="rs__meta">
                                    <span>{tableLine}</span>
                                </div>
                                <hr className="rs__dash" />
                                {items.map((l, k) => (
                                    <div
                                        key={k}
                                        className={
                                            "rs__line" +
                                            (l.qty.trim().startsWith("0")
                                                ? " is-zero"
                                                : "")
                                        }
                                    >
                                        <span className="q">{l.qty}</span>
                                        <span className="l">{l.label}</span>
                                        <span className="m">{l.mark}</span>
                                    </div>
                                ))}
                                <hr className="rs__dash" />
                                <div className="rs__total">
                                    <span>{totalLabel}:</span>
                                    <span>{totalValue}</span>
                                </div>
                                <hr className="rs__dash" />
                                <Barcode seed={storeName + totalValue} />
                                <div className="rs__center rs__muted">
                                    {footer}
                                </div>
                                {stamp ? (
                                    <div
                                        className={
                                            "rs__stamp" +
                                            (p > 0.97 ? " on" : "")
                                        }
                                    >
                                        {stamp}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                    {body ? <p className="rs__body">{body}</p> : null}
                    <div className="rs__actions">
                        {ctaLabel ? (
                            <a className="rs__cta" href={ctaLink}>
                                <span>{ctaLabel}</span>
                                <b aria-hidden="true">→</b>
                            </a>
                        ) : null}
                        <button
                            type="button"
                            className="rs__cta rs__reprint"
                            onClick={reprint}
                        >
                            PRINT AGAIN
                        </button>
                    </div>
                </div>
            </div>
        </section>
    )
}

addPropertyControls(ReceiptStory, {
    photos: {
        type: ControlType.Array,
        title: "Photos",
        maxCount: 3,
        control: {
            type: ControlType.Object,
            controls: {
                image: { type: ControlType.ResponsiveImage, title: "Image" },
                caption: {
                    type: ControlType.String,
                    title: "Caption",
                    defaultValue: "first bite, best bite",
                },
                alt: {
                    type: ControlType.String,
                    title: "Alt",
                    defaultValue: "Burger photo",
                },
            },
        },
        defaultValue: DEF_PHOTOS,
    },
    photoScale: {
        type: ControlType.Number,
        title: "Photo Size",
        defaultValue: 105,
        min: 80,
        max: 150,
        step: 1,
        unit: "%",
        description: "Relative to the receipt printer width",
    },
    showDots: {
        type: ControlType.Boolean,
        title: "Dots & Hint",
        defaultValue: true,
    },
    hint: {
        type: ControlType.String,
        title: "Hint",
        defaultValue: "click for more ↻",
        hidden: (p: any) => !p.showDots,
    },
    title: {
        type: ControlType.String,
        title: "Title",
        defaultValue: "MADE TO BE *SHARED*",
        description: "Wrap a word in *stars* to make it red",
    },
    storeName: {
        type: ControlType.String,
        title: "Store Name",
        defaultValue: "NITEBITE",
    },
    storeAddress: {
        type: ControlType.String,
        title: "Address",
        defaultValue: "123 FLAVOR ST · BROOKLYN NY",
    },
    tableLine: {
        type: ControlType.String,
        title: "Table Line",
        defaultValue: "TABLE 07 · SERVER: MIKE",
    },
    lines: {
        type: ControlType.Array,
        title: "Receipt Lines",
        control: {
            type: ControlType.Object,
            controls: {
                qty: {
                    type: ControlType.String,
                    title: "Qty",
                    defaultValue: "1x",
                },
                label: {
                    type: ControlType.String,
                    title: "Item",
                    defaultValue: "GOOD FOOD",
                },
                mark: {
                    type: ControlType.String,
                    title: "Mark",
                    defaultValue: "✓",
                },
            },
        },
        defaultValue: DEF_LINES,
    },
    totalLabel: {
        type: ControlType.String,
        title: "Total Label",
        defaultValue: "TOTAL",
    },
    totalValue: {
        type: ControlType.String,
        title: "Total Value",
        defaultValue: "A BRIGHTER DAY",
    },
    footer: {
        type: ControlType.String,
        title: "Footer",
        defaultValue: "THANK YOU · COME HUNGRY",
    },
    stamp: { type: ControlType.String, title: "Stamp", defaultValue: "PAID" },
    body: {
        type: ControlType.String,
        title: "Body",
        displayTextArea: true,
        defaultValue:
            "At NITEBITE, we believe great food brings people together. Insanely good burgers, premium ingredients, bold flavors and a whole lot of love.",
    },
    ctaLabel: {
        type: ControlType.String,
        title: "Button",
        defaultValue: "OUR STORY",
    },
    ctaLink: {
        type: ControlType.Link,
        title: "Button Link",
        defaultValue: "/our-story",
    },
    scrollPrint: {
        type: ControlType.Boolean,
        title: "Print on Scroll",
        defaultValue: true,
    },
    sidePadding: {
        type: ControlType.Number,
        title: "Side Padding",
        defaultValue: 32,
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
    paper: {
        type: ControlType.Color,
        title: "Receipt Paper",
        defaultValue: "#FFFDF8",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#111111" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
} as any)
