// NITEBITE hero: giant condensed headline, big burger cutout overlapping it, floating stickers with
// mouse parallax, CTAs under the headline and a red marquee strip. "Fit Screen" sizes the burger so
// the whole hero fills the viewport. Button 1 can open the NITEBITE Order Sheet.
// Phone (<810px): burger first, then headline, text and buttons, then the ticker.
import * as React from "react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { addPropertyControls, ControlType } from "framer"

type Img = { src?: string; srcSet?: string; alt?: string }

const IMG = {
    burger: "/assets/hero-burger.png",
    one: "/assets/sticker-number-one-transparent.png",
    newS: "/assets/sticker-new-transparent.png",
    hot: "/assets/sticker-hot.png",
}

const FONTS: Record<
    string,
    { family: string; lh: number; ls: string; w: number }
> = {
    league: { family: '"League Gothic",sans-serif', lh: 0.84, ls: "0", w: 400 },
    shoulders: {
        family: '"Big Shoulders Display",sans-serif',
        lh: 0.86,
        ls: "0",
        w: 900,
    },
    antonio: {
        family: '"Antonio",sans-serif',
        lh: 0.88,
        ls: "-0.01em",
        w: 700,
    },
    anton: { family: '"Anton",sans-serif', lh: 0.9, ls: "0", w: 400 },
    archivo: {
        family: '"Archivo Black",sans-serif',
        lh: 0.9,
        ls: "-0.035em",
        w: 400,
    },
    bowlby: {
        family: '"Bowlby One",sans-serif',
        lh: 0.92,
        ls: "-0.01em",
        w: 400,
    },
}

const GRAIN =
    "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")"

// Ask the page's Order Sheet to open. Returns true if a sheet handled it.
function requestOrderSheet(): boolean {
    if (typeof window === "undefined") return false
    const ev = new CustomEvent("nitebite:order", { cancelable: true })
    window.dispatchEvent(ev)
    return ev.defaultPrevented
}

type Props = {
    word1: string
    word2: string
    word3: string
    accentWord: number
    titleFont: string
    titleTop: number
    titleGap: number
    ctaPosition: string
    subtitle: string
    primaryLabel: string
    primaryAction: string
    primaryLink: string
    secondaryLabel: string
    secondaryLink: string
    burger?: Img
    burgerAlt: string
    burgerSize: number
    maxImage: number
    imageShift: number
    overlap: number
    imageDrop: number
    sticker1?: Img
    sticker2?: Img
    sticker3?: Img
    showStickers: boolean
    parallax: number
    float: boolean
    grain: number
    fitScreen: boolean
    headerOffset: number
    tickerItems: string[]
    tickerSpeed: number
    showTicker: boolean
    background: string
    ink: string
    red: string
    star: string
    style?: React.CSSProperties
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=League+Gothic&family=Big+Shoulders+Display:wght@900&family=Antonio:wght@700&family=Anton&family=Archivo+Black&family=Bowlby+One&family=Oswald:wght@500;600&display=swap');
.hs { position:relative; width:100%; container-type:inline-size; overflow:hidden; font-family:"Oswald",sans-serif; box-sizing:border-box; display:flex; flex-direction:column; min-height:var(--minh); }
.hs * { box-sizing:border-box; }
.hs__grain { position:absolute; inset:0; z-index:4; pointer-events:none; background-image:${GRAIN}; mix-blend-mode:multiply; opacity:var(--grain); }
.hs__inner { position:relative; flex:1; display:flex; flex-direction:column; padding:var(--ttop) 32px 0; }
.hs__top { position:relative; z-index:5; display:flex; justify-content:space-between; align-items:flex-end; gap:32px; animation:hs-up .6s .2s cubic-bezier(.22,1,.36,1) both; }
.hs__top p { margin:0; max-width:420px; font-weight:500; font-size:clamp(18px,1.5cqw,24px); line-height:1.3; }
.hs__title { position:relative; z-index:1; margin:var(--tgap) 0 0; font-family:var(--tf); font-weight:var(--tw); text-transform:uppercase; line-height:var(--tlh); letter-spacing:var(--tls); white-space:nowrap; display:flex; justify-content:space-between; gap:.1em; visibility:hidden; }
.hs__title.is-fit { visibility:visible; }
.hs__title span { display:inline-block; animation:hs-up .6s cubic-bezier(.22,1,.36,1) both; }
.hs__title span:nth-child(2) { animation-delay:.08s } .hs__title span:nth-child(3) { animation-delay:.16s }
.hs__stage { position:relative; flex:1; display:flex; flex-direction:column; justify-content:flex-end; }
.hs__copy { position:absolute; z-index:5; left:0; top:clamp(20px,2.4cqw,40px); width:min(30%,420px); display:flex; flex-direction:column; gap:28px; animation:hs-up .6s .25s cubic-bezier(.22,1,.36,1) both; }
.hs__copy p { margin:0; font-weight:500; font-size:clamp(18px,1.7cqw,28px); line-height:1.25; }
.hs__btns { display:flex; gap:12px; flex-wrap:wrap; }
.hs__btn { display:inline-flex; align-items:center; justify-content:center; gap:10px; min-height:58px; padding:0 34px; border-radius:999px; border:2px solid var(--ink); font-weight:600; font-size:19px; text-decoration:none; white-space:nowrap; cursor:pointer; transition:background .16s ease-out,color .16s ease-out,border-color .16s ease-out,transform .1s ease-out; }
.hs__btn:active { transform:scale(.97); }
.hs__btn--red { background:var(--red); border-color:var(--ink); color:var(--bg); }
.hs__btn--red:hover { background:var(--ink); }
.hs__btn--ghost { color:var(--ink); background:var(--bg); }
.hs__btn--ghost:hover { background:var(--ink); color:var(--bg); }
.hs__art { position:relative; z-index:2; width:var(--artw); align-self:flex-end; margin-right:calc(-32px + var(--shift)); margin-top:calc(var(--overlap) + var(--drop)); }
.hs__layer { will-change:transform; }
.hs__burger { display:block; width:100%; height:auto; animation:hs-burger .9s .1s cubic-bezier(.22,1,.36,1) both; }
.hs__sticker { position:absolute; z-index:3; }
.hs__sticker img { display:block; width:100%; height:auto; filter:drop-shadow(0 10px 18px rgba(0,0,0,.18)); transition:transform .25s cubic-bezier(.34,1.56,.64,1); }
.hs__sticker:hover img { transform:scale(1.08) rotate(-4deg); }
.hs__pop { animation:hs-pop .55s cubic-bezier(.34,1.56,.64,1) both; }
.hs__float { animation:hs-float 5s ease-in-out infinite; }
.hs__s1 { width:15%; left:20%; top:12%; } .hs__s1 .hs__pop { animation-delay:.55s } .hs__s1 .hs__float { animation-duration:5.2s }
.hs__s2 { width:17%; right:8%; top:10%; } .hs__s2 .hs__pop { animation-delay:.7s } .hs__s2 .hs__float { animation-duration:6s; animation-delay:-2s }
.hs__s3 { width:14%; right:10%; top:52%; } .hs__s3 .hs__pop { animation-delay:.85s } .hs__s3 .hs__float { animation-duration:4.6s; animation-delay:-1s }
.hs__ticker { position:relative; z-index:6; margin-top:-3cqw; background:var(--red); color:var(--bg); overflow:hidden; padding:16px 0; }
.hs__track { display:flex; width:max-content; animation:hs-marquee var(--speed) linear infinite; }
.hs__group { display:flex; align-items:center; }
.hs__item { font-family:var(--tf); font-weight:var(--tw); font-size:clamp(26px,3.2cqw,52px); line-height:1; text-transform:uppercase; white-space:nowrap; padding:0 32px; }
.hs__star { color:var(--star); font-size:clamp(22px,2.4cqw,38px); line-height:1; }
@keyframes hs-up { from { opacity:0; transform:translateY(24px) } to { opacity:1; transform:none } }
@keyframes hs-burger { from { opacity:0; transform:translateY(60px) scale(.96) } to { opacity:1; transform:none } }
@keyframes hs-pop { 0% { opacity:0; transform:scale(.3) rotate(-18deg) } 100% { opacity:1; transform:none } }
@keyframes hs-float { 0%,100% { transform:translateY(0) rotate(0) } 50% { transform:translateY(-10px) rotate(3deg) } }
@keyframes hs-marquee { from { transform:translateX(0) } to { transform:translateX(-50%) } }
.hs--nofloat .hs__float { animation:none; }
@media (prefers-reduced-motion: reduce) {
  .hs *, .hs__track { animation:none !important; }
  .hs__layer { transform:none !important; }
}
@container (max-width: 900px) {
  .hs { min-height:0 !important; }
  .hs__inner { padding:var(--ttop) 20px 0; }
  .hs__top { flex-direction:column; align-items:flex-start; gap:20px; }
  .hs__copy { position:relative; top:auto; width:auto; padding-top:28px; gap:20px; }
  .hs__art { width:auto !important; align-self:stretch; margin:8px -20px 0 !important; }
  .hs__s1 { left:8%; top:10%; width:20%; } .hs__s2 { right:4%; top:6%; width:21%; } .hs__s3 { right:8%; top:52%; width:17%; }
  .hs__ticker { margin-top:-7cqw; padding:14px 0; }
}
/* Phone: burger first, then headline + copy, ticker last */
@container (max-width: 809px) {
  .hs__inner { padding-top:12px; }
  .hs__stage { display:contents; }
  .hs__art { order:-1; margin:0 -20px 4px !important; }
  .hs__title { order:0; }
  .hs__copy { order:1; padding-top:20px; }
  .hs__ticker { margin-top:36px; }
  .hs__s1 { left:4%; top:4%; } .hs__s2 { right:3%; top:2%; } .hs__s3 { right:5%; top:50%; }
}
@container (max-width: 600px) {
  .hs__title { flex-direction:column; gap:0; }
  .hs__s1 { width:24%; } .hs__s2 { width:25%; } .hs__s3 { width:21%; }
}
@container (max-width: 480px) {
  .hs__btns { flex-direction:column; width:100%; }
  .hs__btn { width:100%; }
  .hs__item { padding:0 18px; }
}
`

/**
 * NITEBITE Smash Hero
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 900
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function HeroSmash(props: Props) {
    const {
        word1 = "SMASHED.",
        word2 = "SEARED.",
        word3 = "SERVED.",
        accentWord = 2,
        titleFont = "league",
        titleTop = 120,
        titleGap = 28,
        ctaPosition = "under",
        subtitle = "Brooklyn smash burgers, crispy edges, no shortcuts.",
        primaryLabel = "ORDER NOW",
        primaryAction = "sheet",
        primaryLink = "/menu",
        secondaryLabel = "VIEW MENU",
        secondaryLink = "/menu",
        burger,
        burgerAlt = "Double smash burger with melted cheese on a tray with NITEBITE paper",
        burgerSize = 88,
        maxImage = 82,
        imageShift = 0,
        overlap = 30,
        imageDrop = 0,
        sticker1,
        sticker2,
        sticker3,
        showStickers = true,
        parallax = 1,
        float = true,
        grain = 0.12,
        fitScreen = false,
        headerOffset = 96,
        tickerItems = [
            "SMASH BURGER",
            "CRISPY CHICKEN",
            "LOADED FRIES",
            "SHAKES",
            "ICE CREAM",
        ],
        tickerSpeed = 30,
        showTicker = true,
        background = "#FAF3E6",
        ink = "#111111",
        red = "#DA0711",
        star = "#FFD21F",
        style,
    } = props

    const font = FONTS[titleFont] || FONTS.league
    const top = ctaPosition === "top"
    const rootRef = useRef<HTMLDivElement>(null)
    const topRef = useRef<HTMLDivElement>(null)
    const titleRef = useRef<HTMLHeadingElement>(null)
    const tickerRef = useRef<HTMLDivElement>(null)
    const imgRef = useRef<HTMLImageElement>(null)
    const [fs, setFs] = useState(0)
    const [artW, setArtW] = useState<number | null>(null)
    const [minH, setMinH] = useState(0)

    useLayoutEffect(() => {
        const h = titleRef.current
        if (!h) return
        const fit = () => {
            const avail = h.clientWidth
            if (!avail) return
            const BASE = 100
            h.style.fontSize = BASE + "px"
            const spans = Array.from(h.children) as HTMLElement[]
            const column = getComputedStyle(h).flexDirection === "column"
            let need = 0
            if (column) need = Math.max(...spans.map((s) => s.scrollWidth))
            else
                need =
                    spans.reduce((a, s) => a + s.scrollWidth, 0) +
                    BASE * 0.1 * (spans.length - 1)
            const size = Math.max(
                24,
                Math.floor(((BASE * avail) / Math.max(need, 1)) * 0.99)
            )
            h.style.fontSize = size + "px"
            h.classList.add("is-fit")
            setFs(size)
        }
        fit()
        const ro =
            typeof ResizeObserver !== "undefined"
                ? new ResizeObserver(fit)
                : null
        ro?.observe(h)
        const fonts = (document as any).fonts
        fonts?.ready?.then(fit)
        fonts?.addEventListener?.("loadingdone", fit)
        return () => {
            ro?.disconnect()
            fonts?.removeEventListener?.("loadingdone", fit)
        }
    }, [word1, word2, word3, titleFont])

    const titleH = fs * font.lh

    // Fit Screen: size the burger so top space + title + burger + ticker = viewport height.
    useLayoutEffect(() => {
        const root = rootRef.current
        if (!root || typeof window === "undefined") return
        const calc = () => {
            const W = root.clientWidth
            if (!fitScreen || W <= 900 || !fs) {
                setArtW(null)
                setMinH(0)
                return
            }
            const img = imgRef.current
            const ratio =
                img && img.naturalWidth
                    ? img.naturalWidth / img.naturalHeight
                    : 2.66
            const target = Math.max(560, window.innerHeight - headerOffset)
            const padTop = Math.min(titleTop, (titleTop * W) / 1440)
            const topH =
                top && topRef.current
                    ? topRef.current.offsetHeight + titleGap
                    : 0
            const tickerH = tickerRef.current
                ? tickerRef.current.offsetHeight - W * 0.03
                : 0
            const overlapPx = (titleH * overlap) / 100 - imageDrop
            const artH = target - padTop - topH - titleH + overlapPx - tickerH
            const w = Math.max(
                W * 0.45,
                Math.min((W * maxImage) / 100, artH * ratio)
            )
            setArtW(Math.round(w))
            setMinH(target)
        }
        calc()
        window.addEventListener("resize", calc)
        const img = imgRef.current
        img?.addEventListener("load", calc)
        return () => {
            window.removeEventListener("resize", calc)
            img?.removeEventListener("load", calc)
        }
    }, [
        fitScreen,
        headerOffset,
        fs,
        overlap,
        imageDrop,
        maxImage,
        showTicker,
        top,
        titleGap,
        titleH,
        titleTop,
    ])

    useEffect(() => {
        const root = rootRef.current
        if (!root || typeof window === "undefined" || !parallax) return
        if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
            return
        if (window.matchMedia?.("(hover: none)").matches) return
        const layers = Array.from(
            root.querySelectorAll<HTMLElement>("[data-depth]")
        )
        let tx = 0,
            ty = 0,
            x = 0,
            y = 0,
            raf = 0
        const onMove = (e: MouseEvent) => {
            tx = (e.clientX / window.innerWidth) * 2 - 1
            ty = (e.clientY / window.innerHeight) * 2 - 1
            if (!raf) raf = requestAnimationFrame(tick)
        }
        const tick = () => {
            x += (tx - x) * 0.08
            y += (ty - y) * 0.08
            for (const el of layers) {
                const d = parseFloat(el.dataset.depth || "0") * parallax
                el.style.transform = `translate3d(${(x * d).toFixed(2)}px, ${(y * d).toFixed(2)}px, 0)`
            }
            raf =
                Math.abs(tx - x) + Math.abs(ty - y) > 0.001
                    ? requestAnimationFrame(tick)
                    : 0
        }
        window.addEventListener("mousemove", onMove, { passive: true })
        return () => {
            window.removeEventListener("mousemove", onMove)
            if (raf) cancelAnimationFrame(raf)
        }
    }, [parallax])

    const onPrimary = (e: React.MouseEvent) => {
        if (primaryAction === "sheet" && requestOrderSheet()) e.preventDefault()
    }

    const words = [word1, word2, word3]
    const items =
        tickerItems && tickerItems.length ? tickerItems : ["SMASH BURGER"]
    const group = (key: string) => (
        <div className="hs__group" key={key} aria-hidden={key === "b"}>
            {items.map((t, i) => (
                <React.Fragment key={i}>
                    <span className="hs__item">{t}</span>
                    <span className="hs__star">★</span>
                </React.Fragment>
            ))}
        </div>
    )
    const stickers: [Img | undefined, string, string, number, string][] = [
        [sticker1, IMG.one, "hs__s1", 38, "#1 bestseller"],
        [sticker2, IMG.newS, "hs__s2", 30, "New"],
        [sticker3, IMG.hot, "hs__s3", 46, "Hot"],
    ]
    const buttons = (
        <div className="hs__btns">
            {primaryLabel ? (
                <a
                    className="hs__btn hs__btn--red"
                    href={primaryLink}
                    onClick={onPrimary}
                >
                    {primaryLabel}
                </a>
            ) : null}
            {secondaryLabel ? (
                <a className="hs__btn hs__btn--ghost" href={secondaryLink}>
                    {secondaryLabel}
                </a>
            ) : null}
        </div>
    )
    // Top spacing scales down with width: full value at 1440px+, proportional below.
    const ttop = `max(8px, min(${titleTop}px, ${(titleTop / 14.4).toFixed(3)}cqw))`

    return (
        <section
            ref={rootRef}
            className={"hs" + (float ? "" : " hs--nofloat")}
            style={
                {
                    ...style,
                    background,
                    color: ink,
                    "--bg": background,
                    "--ink": ink,
                    "--red": red,
                    "--star": star,
                    "--tf": font.family,
                    "--tw": String(font.w),
                    "--tlh": String(font.lh),
                    "--tls": font.ls,
                    "--ttop": ttop,
                    "--tgap": top ? `${titleGap}px` : "0px",
                    "--grain": String(grain),
                    "--speed": `${tickerSpeed}s`,
                    "--artw": artW ? `${artW}px` : `${burgerSize}%`,
                    "--shift": `${imageShift}%`,
                    "--overlap": `${-(titleH * overlap) / 100}px`,
                    "--drop": `${imageDrop}px`,
                    "--minh": minH ? `${minH}px` : "0px",
                } as React.CSSProperties
            }
        >
            <style>{CSS}</style>
            {grain > 0 ? <div className="hs__grain" aria-hidden /> : null}
            <div className="hs__inner">
                {top && (
                    <div className="hs__top" ref={topRef}>
                        {subtitle ? <p>{subtitle}</p> : <span />}
                        {buttons}
                    </div>
                )}
                <h1 className="hs__title" ref={titleRef}>
                    {words.map((w, i) => (
                        <span
                            key={i}
                            style={{ color: accentWord === i + 1 ? red : ink }}
                        >
                            {w}
                        </span>
                    ))}
                </h1>
                <div className="hs__stage">
                    {!top && (
                        <div className="hs__copy">
                            {subtitle ? <p>{subtitle}</p> : null}
                            {buttons}
                        </div>
                    )}
                    <div className="hs__art">
                        <div className="hs__layer" data-depth="6">
                            <img
                                ref={imgRef}
                                className="hs__burger"
                                src={burger?.src || IMG.burger}
                                srcSet={burger?.srcSet}
                                alt={burgerAlt}
                                fetchPriority="high"
                            />
                        </div>
                        {showStickers &&
                            stickers.map(([img, def, cls, depth, alt]) => (
                                <div key={cls} className={"hs__sticker " + cls}>
                                    <div
                                        className="hs__layer"
                                        data-depth={depth}
                                    >
                                        <div className="hs__pop">
                                            <div className="hs__float">
                                                <img
                                                    src={img?.src || def}
                                                    srcSet={img?.srcSet}
                                                    alt={alt}
                                                    draggable={false}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>
            </div>
            {showTicker && (
                <div
                    ref={tickerRef}
                    className="hs__ticker"
                    role="marquee"
                    aria-label={items.join(", ")}
                >
                    <div className="hs__track">
                        {group("a")}
                        {group("b")}
                    </div>
                </div>
            )}
        </section>
    )
}

addPropertyControls(HeroSmash, {
    word1: {
        type: ControlType.String,
        title: "Word 1",
        defaultValue: "SMASHED.",
    },
    word2: {
        type: ControlType.String,
        title: "Word 2",
        defaultValue: "SEARED.",
    },
    word3: {
        type: ControlType.String,
        title: "Word 3",
        defaultValue: "SERVED.",
    },
    accentWord: {
        type: ControlType.Enum,
        title: "Red Word",
        options: [0, 1, 2, 3],
        optionTitles: ["None", "1", "2", "3"],
        defaultValue: 2,
        displaySegmentedControl: true,
    },
    titleFont: {
        type: ControlType.Enum,
        title: "Title Font",
        options: [
            "league",
            "shoulders",
            "antonio",
            "anton",
            "archivo",
            "bowlby",
        ],
        optionTitles: [
            "League Gothic",
            "Big Shoulders",
            "Antonio",
            "Anton",
            "Archivo Black",
            "Bowlby One",
        ],
        defaultValue: "league",
    },
    titleTop: {
        type: ControlType.Number,
        title: "Top Space",
        defaultValue: 120,
        min: 0,
        max: 400,
        step: 4,
        unit: "px",
        description:
            "Space above the headline (at 1440px; scales down on smaller screens)",
    },
    ctaPosition: {
        type: ControlType.Enum,
        title: "CTA Position",
        options: ["under", "top"],
        optionTitles: ["Under Title", "Above Title"],
        defaultValue: "under",
        displaySegmentedControl: true,
    },
    titleGap: {
        type: ControlType.Number,
        title: "Title Gap",
        defaultValue: 28,
        min: 0,
        max: 200,
        unit: "px",
        hidden: (p: any) => p.ctaPosition !== "top",
    },
    subtitle: {
        type: ControlType.String,
        title: "Subtitle",
        displayTextArea: true,
        defaultValue: "Brooklyn smash burgers, crispy edges, no shortcuts.",
    },
    primaryLabel: {
        type: ControlType.String,
        title: "Button 1",
        defaultValue: "ORDER NOW",
    },
    primaryAction: {
        type: ControlType.Enum,
        title: "Button 1 Opens",
        options: ["sheet", "link"],
        optionTitles: ["Order Sheet", "Link"],
        defaultValue: "sheet",
        displaySegmentedControl: true,
        description:
            "Order Sheet needs an Order Sheet layer on the page; otherwise the link is used.",
    },
    primaryLink: {
        type: ControlType.Link,
        title: "Button 1 Link",
        defaultValue: "/menu",
    },
    secondaryLabel: {
        type: ControlType.String,
        title: "Button 2",
        defaultValue: "VIEW MENU",
    },
    secondaryLink: {
        type: ControlType.Link,
        title: "Button 2 Link",
        defaultValue: "/menu",
    },
    burger: { type: ControlType.ResponsiveImage, title: "Hero Image" },
    burgerAlt: {
        type: ControlType.String,
        title: "Image Alt",
        defaultValue:
            "Double smash burger with melted cheese on a tray with NITEBITE paper",
    },
    fitScreen: {
        type: ControlType.Boolean,
        title: "Fit Screen",
        defaultValue: false,
        description: "Desktop: hero fills the viewport, image scales to fit",
    },
    headerOffset: {
        type: ControlType.Number,
        title: "Header Height",
        defaultValue: 96,
        min: 0,
        max: 200,
        unit: "px",
        hidden: (p: any) => !p.fitScreen,
    },
    maxImage: {
        type: ControlType.Number,
        title: "Max Image Width",
        defaultValue: 82,
        min: 50,
        max: 110,
        step: 1,
        unit: "%",
        hidden: (p: any) => !p.fitScreen,
    },
    burgerSize: {
        type: ControlType.Number,
        title: "Image Size",
        defaultValue: 88,
        min: 50,
        max: 110,
        step: 1,
        unit: "%",
        hidden: (p: any) => p.fitScreen,
    },
    imageShift: {
        type: ControlType.Number,
        title: "Image Shift",
        defaultValue: 0,
        min: -10,
        max: 40,
        step: 1,
        unit: "%",
        description: "Move the image left (+) or right (−)",
    },
    overlap: {
        type: ControlType.Number,
        title: "Overlap",
        defaultValue: 30,
        min: 0,
        max: 100,
        step: 1,
        unit: "%",
        description: "How far the image rises into the headline",
    },
    imageDrop: {
        type: ControlType.Number,
        title: "Image Drop",
        defaultValue: 0,
        min: -200,
        max: 600,
        step: 10,
        unit: "px",
        description: "Push the image (and ticker) down",
    },
    showStickers: {
        type: ControlType.Boolean,
        title: "Stickers",
        defaultValue: true,
    },
    sticker1: {
        type: ControlType.ResponsiveImage,
        title: "Sticker 1",
        hidden: (p: any) => !p.showStickers,
    },
    sticker2: {
        type: ControlType.ResponsiveImage,
        title: "Sticker 2",
        hidden: (p: any) => !p.showStickers,
    },
    sticker3: {
        type: ControlType.ResponsiveImage,
        title: "Sticker 3",
        hidden: (p: any) => !p.showStickers,
    },
    parallax: {
        type: ControlType.Number,
        title: "Parallax",
        defaultValue: 1,
        min: 0,
        max: 3,
        step: 0.1,
        description: "0 = off",
    },
    float: { type: ControlType.Boolean, title: "Float", defaultValue: true },
    grain: {
        type: ControlType.Number,
        title: "Paper Grain",
        defaultValue: 0.12,
        min: 0,
        max: 0.5,
        step: 0.01,
        description: "0 = off",
    },
    showTicker: {
        type: ControlType.Boolean,
        title: "Ticker",
        defaultValue: true,
    },
    tickerItems: {
        type: ControlType.Array,
        title: "Ticker Items",
        control: { type: ControlType.String },
        defaultValue: [
            "SMASH BURGER",
            "CRISPY CHICKEN",
            "LOADED FRIES",
            "SHAKES",
            "ICE CREAM",
        ],
        hidden: (p: any) => !p.showTicker,
    },
    tickerSpeed: {
        type: ControlType.Number,
        title: "Ticker Speed",
        defaultValue: 30,
        min: 8,
        max: 90,
        unit: "s",
        hidden: (p: any) => !p.showTicker,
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
        title: "Ticker Star",
        defaultValue: "#FFD21F",
    },
} as any)
