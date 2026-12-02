// Menu category pills with active state.
// Highlights the section currently in view (anchors come from ScrollAnchor components),
// smooth-scrolls on click, honours /menu#burgers deep links, scrolls horizontally on mobile.
// Categories are editable in the properties panel (label + anchor id).
// Background Strip off (default) = pills float over the content (each pill keeps its own fill).
import * as React from "react"
import { useEffect, useRef, useState, startTransition } from "react"
import { addPropertyControls, ControlType } from "framer"

type Filter = { label: string; target: string }

type Props = {
    filters: Filter[]
    showStrip: boolean
    cream: string
    ink: string
    red: string
    offset: number
    style?: React.CSSProperties
}

const DEFAULT_FILTERS: Filter[] = [
    { label: "BURGERS", target: "burgers" },
    { label: "CHICKEN", target: "chicken" },
    { label: "FRIES & SIDES", target: "fries" },
    { label: "ICE CREAM", target: "ice-cream" },
    { label: "SHAKES", target: "shakes" },
    { label: "DRINKS", target: "drinks" },
]

/**
 * Menu category pills
 * @framerIntrinsicWidth 900
 * @framerIntrinsicHeight 64
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function MenuFilters(props: Props) {
    const {
        filters: rawFilters,
        showStrip = false,
        cream = "#FAF3E6",
        ink = "#000000",
        red = "#DA0711",
        offset = 112,
        style,
    } = props
    const filters =
        rawFilters && rawFilters.length
            ? rawFilters.filter((f) => f && f.target)
            : DEFAULT_FILTERS
    const key = filters.map((f) => f.target).join("|")
    const [active, setActive] = useState<string>(filters[0]?.target || "")
    const navRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        if (typeof window === "undefined" || !filters.length) return
        let raf = 0
        const update = () => {
            raf = 0
            let current = filters[0].target
            for (const f of filters) {
                const el = document.getElementById(f.target)
                if (el && el.getBoundingClientRect().top - offset - 24 <= 0)
                    current = f.target
            }
            startTransition(() => setActive(current))
        }
        const onScroll = () => {
            if (!raf) raf = window.requestAnimationFrame(update)
        }
        update()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            if (raf) window.cancelAnimationFrame(raf)
        }
    }, [offset, key])

    useEffect(() => {
        if (typeof window === "undefined") return
        const hash = window.location.hash.replace("#", "")
        if (!hash || !filters.some((f) => f.target === hash)) return
        const t = window.setTimeout(() => {
            const el = document.getElementById(hash)
            if (el)
                window.scrollTo({
                    top:
                        el.getBoundingClientRect().top +
                        window.scrollY -
                        offset,
                    behavior: "smooth",
                })
        }, 300)
        return () => window.clearTimeout(t)
    }, [offset, key])

    useEffect(() => {
        const nav = navRef.current
        if (!nav) return
        const pill = nav.querySelector<HTMLAnchorElement>(
            `[data-target="${active}"]`
        )
        if (pill && nav.scrollWidth > nav.clientWidth) {
            nav.scrollTo({
                left:
                    pill.offsetLeft -
                    nav.clientWidth / 2 +
                    pill.clientWidth / 2,
                behavior: "smooth",
            })
        }
    }, [active])

    const scrollTo = (
        event: React.MouseEvent<HTMLAnchorElement>,
        target: string
    ) => {
        event.preventDefault()
        const element = document.getElementById(target)
        if (!element) return
        const top =
            element.getBoundingClientRect().top + window.scrollY - offset
        window.scrollTo({ top, behavior: "smooth" })
        window.history.replaceState(null, "", `#${target}`)
        startTransition(() => setActive(target))
    }

    return (
        <div
            className={"mf-wrap" + (showStrip ? "" : " mf-wrap--float")}
            style={
                {
                    ...style,
                    background: showStrip ? cream : "transparent",
                    "--cream": cream,
                    "--ink": ink,
                    "--red": red,
                } as React.CSSProperties
            }
        >
            <style>{`
        .mf-wrap { position:relative; width:100%; container-type:inline-size; }
        .mf-wrap--float { pointer-events:none; }
        .mf { width:100%; padding:10px 16px; display:flex; justify-content:center; align-items:center; gap:10px; box-sizing:border-box; overflow-x:auto; scrollbar-width:none; -webkit-overflow-scrolling:touch; }
        .mf::-webkit-scrollbar { display:none; }
        .mf a { pointer-events:auto; flex:none; display:inline-flex; align-items:center; justify-content:center; min-height:44px; padding:10px 18px; border:1.5px solid var(--ink); border-radius:999px; background:var(--cream); color:var(--ink); font-family:"Oswald",sans-serif; font-size:16px; font-weight:600; line-height:1; text-decoration:none; white-space:nowrap; cursor:pointer; box-sizing:border-box; transition:color .18s ease-out, background-color .18s ease-out, border-color .18s ease-out; }
        .mf a:hover { border-color:var(--red); color:var(--red); }
        .mf a.is-active { background:var(--red); border-color:var(--red); color:var(--cream); }
        .mf a:focus-visible { outline:2px solid var(--red); outline-offset:2px; }
        @container (max-width: 760px) {
          .mf { justify-content:flex-start; padding:10px 16px; gap:8px; pointer-events:auto; }
          .mf a { font-size:14px; padding:9px 14px; }
        }
      `}</style>
            <nav
                className="mf"
                aria-label="Menu categories"
                ref={navRef as any}
            >
                {filters.map((f) => (
                    <a
                        key={f.target}
                        data-target={f.target}
                        className={
                            active === f.target ? "is-active" : undefined
                        }
                        aria-current={active === f.target ? "true" : undefined}
                        href={`#${f.target}`}
                        onClick={(e) => scrollTo(e, f.target)}
                    >
                        {f.label}
                    </a>
                ))}
            </nav>
        </div>
    )
}

addPropertyControls(MenuFilters, {
    filters: {
        type: ControlType.Array,
        title: "Categories",
        control: {
            type: ControlType.Object,
            controls: {
                label: {
                    type: ControlType.String,
                    title: "Label",
                    defaultValue: "BURGERS",
                },
                target: {
                    type: ControlType.String,
                    title: "Anchor ID",
                    defaultValue: "burgers",
                    description:
                        "Must match the ScrollAnchor ID of the section",
                },
            },
        },
        defaultValue: DEFAULT_FILTERS,
    },
    showStrip: {
        type: ControlType.Boolean,
        title: "Background Strip",
        defaultValue: false,
        description:
            "Solid strip behind the pills. Off = pills float over the content.",
    },
    cream: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#000000" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
    offset: {
        type: ControlType.Number,
        title: "Header Offset",
        defaultValue: 112,
        min: 0,
        max: 240,
        step: 1,
        unit: "px",
    },
} as any)
