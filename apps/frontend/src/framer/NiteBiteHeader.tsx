// NiteBite responsive header with mobile drawer.
// Container queries: adapts to its own width (Framer canvas breakpoints + live site).
// <= 960px: links and the ORDER NOW button hide, a real-burger menu icon opens a full-height drawer
// (rendered in a portal on <body>) which holds the links and the ORDER NOW button.
// ORDER NOW: "Order Sheet" mode opens the NITEBITE Order Sheet if one is on the page (falls back to the link).
// Content is always vertically centered in whatever height the header layer has.
// Logo: Nitebite logo by default; upload a custom image in "Logo" to replace it.
// Logo size is fixed per screen size (223px desktop / 160px tablet / 120px phone) so it never grows.
import * as React from "react"
import { useState, useEffect, startTransition } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType } from "framer"
function Wordmark({ title = "Nitebite" }: { title?: string }) {
    return <img src="/assets/nitebite-logo-transparent.png" alt={title} style={{ display: "block", width: "100%", height: "auto" }} />
}

type ImageValue = { src?: string; srcSet?: string; alt?: string }

type Props = {
    logo: string
    logoImage?: ImageValue
    logoWidth?: number
    orderLabel: string
    orderAction: string
    homeLabel: string
    menuLabel: string
    storyLabel: string
    eventsLabel: string
    contactLabel: string
    homeHref: string
    menuHref: string
    storyHref: string
    eventsHref: string
    contactHref: string
    orderHref: string
    background: string
    ink: string
    red: string
    style?: React.CSSProperties
}

const CSS = `
  .gh-wrap { position:relative; width:100%; height:100%; container-type:inline-size; display:flex; flex-direction:column; }
  .gh { flex:1; width:100%; min-height:88px; padding:18px 32px; display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:24px; box-sizing:border-box; }
  .gh__nav { display:flex; align-items:center; gap:30px; }
  .gh a, .gh-drawer a { -webkit-tap-highlight-color:transparent; }
  .gh__nav a, .gh__order { font-family:"Oswald",sans-serif; font-weight:600; font-size:16px; line-height:1; text-decoration:none; white-space:nowrap; }
  .gh__nav a { color:inherit; transition:color .16s ease-out; }
  .gh__nav a:hover { color:var(--red); }
  .gh__logo { display:flex; align-items:center; justify-content:center; flex:none; width:223px; max-width:30cqw; text-decoration:none; color:var(--red); }
  .gh__logo img, .gh__logo svg { display:block; width:100%; height:auto; }
  .gh__actions { display:flex; justify-content:flex-end; align-items:center; gap:12px; }
  .gh__order { display:inline-flex; align-items:center; gap:12px; min-height:44px; padding:14px 22px; border-radius:999px; color:var(--bg); background:var(--red); box-sizing:border-box; cursor:pointer; }
  .gh__order b { display:inline-block; transition:transform .16s ease-out; }
  .gh__order:hover b { transform:translateX(4px); }
  .gh__toggle { display:none; width:48px; height:48px; border:0; padding:0; background:transparent; cursor:pointer; align-items:center; justify-content:center; }
  .gh-burger g { transition:transform .28s cubic-bezier(.22,1,.36,1), opacity .2s ease-out; transform-box:fill-box; transform-origin:center; }
  .gh-burger.is-open .gh-burger__top { transform:translateY(8px) rotate(45deg) scaleY(.55); }
  .gh-burger.is-open .gh-burger__bottom { transform:translateY(-8px) rotate(-45deg) scaleY(.55); }
  .gh-burger.is-open .gh-burger__patty { transform:translateX(26px); opacity:0; }
  .gh-drawer-overlay { position:fixed; inset:0; background:rgba(0,0,0,.35); opacity:0; pointer-events:none; transition:opacity .2s ease-out; z-index:9998; }
  .gh-drawer-overlay.is-open { opacity:1; pointer-events:auto; }
  .gh-drawer { position:fixed; top:0; right:0; bottom:0; width:min(420px,100vw); background:var(--bg); color:var(--ink); transform:translateX(100%); transition:transform .28s cubic-bezier(.22,1,.36,1); z-index:9999; display:flex; flex-direction:column; padding:16px 22px 32px; box-sizing:border-box; visibility:hidden; }
  .gh-drawer.is-open { transform:translateX(0); visibility:visible; }
  .gh-drawer__top { display:flex; justify-content:space-between; align-items:center; min-height:56px; }
  .gh-drawer__top .gh__logo { width:140px; max-width:none; justify-content:flex-start; }
  .gh-drawer .gh__toggle { display:inline-flex; }
  .gh-drawer__links { display:flex; flex-direction:column; margin-top:32px; }
  .gh-drawer__links a { font-family:"Bowlby One SC",sans-serif; font-size:40px; line-height:1.1; letter-spacing:-0.03em; color:inherit; text-decoration:none; padding:12px 0; border-bottom:1px solid rgba(0,0,0,.1); transition:color .16s ease-out; }
  .gh-drawer__links a:hover { color:var(--red); }
  .gh-drawer__cta { margin-top:auto; padding-top:24px; }
  .gh-drawer__cta .gh__order { width:100%; justify-content:center; font-size:18px; padding:18px 22px; }
  @container (max-width: 960px) {
    .gh { padding:12px 20px; gap:12px; min-height:72px; grid-template-columns:auto 1fr auto; }
    .gh__nav { display:none; }
    .gh__logo { width:160px; justify-content:flex-start; grid-column:1; grid-row:1; }
    .gh__actions { grid-column:3; }
    .gh__actions .gh__order { display:none; }
    .gh__toggle { display:inline-flex; }
  }
  @container (max-width: 520px) {
    .gh { padding:10px 14px; }
    .gh__logo { width:120px; }
  }
`

// Ask the page's Order Sheet to open. Returns true if a sheet handled it.
function requestOrderSheet(): boolean {
    if (typeof window === "undefined") return false
    const ev = new CustomEvent("nitebite:order", { cancelable: true })
    window.dispatchEvent(ev)
    return ev.defaultPrevented
}

function BurgerIcon({ open }: { open: boolean }) {
    return (
        <svg
            className={"gh-burger" + (open ? " is-open" : "")}
            width="34"
            height="30"
            viewBox="0 0 34 30"
            aria-hidden="true"
        >
            <g className="gh-burger__top">
                <path
                    d="M3 11 C3 4.5 9 1.5 17 1.5 C25 1.5 31 4.5 31 11 Z"
                    fill="#E8A33D"
                />
                <circle cx="11" cy="6" r="0.9" fill="#FAF3E6" />
                <circle cx="17" cy="4.6" r="0.9" fill="#FAF3E6" />
                <circle cx="23" cy="6" r="0.9" fill="#FAF3E6" />
            </g>
            <g className="gh-burger__patty">
                <rect
                    x="2"
                    y="13"
                    width="30"
                    height="4.5"
                    rx="2.25"
                    fill="#5A2A12"
                />
                <path
                    d="M5 13 H29 L26 16.5 L22 14.5 L18 17 L14 14.5 L10 16.5 Z"
                    fill="#F6C23E"
                />
            </g>
            <g className="gh-burger__bottom">
                <path
                    d="M3 20 H31 C31 25 27 28 22 28 H12 C7 28 3 25 3 20 Z"
                    fill="#E8A33D"
                />
            </g>
        </svg>
    )
}

/**
 * NiteBite responsive header
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 96
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function NiteBiteHeader(props: Props) {
    const {
        logo = "Nitebite",
        logoImage,
        orderLabel = "ORDER NOW",
        orderAction = "sheet",
        homeLabel = "HOME",
        menuLabel = "MENU",
        storyLabel = "OUR STORY",
        eventsLabel = "EVENTS",
        contactLabel = "CONTACT",
        homeHref = "/",
        menuHref = "/menu",
        storyHref = "/our-story",
        eventsHref = "/events",
        contactHref = "/contact",
        orderHref = "/menu",
        background = "#FAF3E6",
        ink = "#000000",
        red = "#DA0711",
        style,
    } = props

    const [open, setOpen] = useState(false)
    const [mounted, setMounted] = useState(false)
    const toggle = () => startTransition(() => setOpen((v) => !v))
    const close = () => startTransition(() => setOpen(false))

    useEffect(() => {
        startTransition(() => setMounted(true))
    }, [])

    useEffect(() => {
        if (typeof document === "undefined") return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") close()
        }
        document.addEventListener("keydown", onKey)
        if (open) document.body.style.overflow = "hidden"
        return () => {
            document.removeEventListener("keydown", onKey)
            if (open) document.body.style.overflow = ""
        }
    }, [open])

    const resolvedStoryHref =
        !storyHref || storyHref === "/" || storyHref === "/menu"
            ? "/our-story"
            : storyHref

    const onOrder = (e: React.MouseEvent, fromDrawer: boolean) => {
        if (orderAction !== "sheet") {
            if (fromDrawer) close()
            return
        }
        if (fromDrawer) {
            // Close the drawer first, then open the sheet so scroll locking doesn't clash.
            e.preventDefault()
            close()
            setTimeout(() => {
                if (!requestOrderSheet() && orderHref)
                    window.location.href = orderHref
            }, 300)
            return
        }
        if (requestOrderSheet()) e.preventDefault()
    }

    const isExternalOrder =
        orderAction === "link" && /^https?:\/\//.test(orderHref || "")
    const orderTarget = isExternalOrder
        ? { target: "_blank", rel: "noopener" }
        : {}

    const vars = {
        "--bg": background,
        "--ink": ink,
        "--red": red,
    } as React.CSSProperties

    const links: [string, string][] = [
        [homeLabel, homeHref],
        [menuLabel, menuHref],
        [storyLabel, resolvedStoryHref],
        [eventsLabel, eventsHref],
        [contactLabel, contactHref],
    ].filter(([label, href]) => label && href) as [string, string][]
    const hasLogo = Boolean(logoImage?.src)
    const logoEl = hasLogo ? (
        <img
            src={logoImage?.src}
            srcSet={logoImage?.srcSet}
            alt={logoImage?.alt || logo}
        />
    ) : (
        <Wordmark title={logo} />
    )

    const drawer = (
        <div style={vars}>
            <div
                className={"gh-drawer-overlay" + (open ? " is-open" : "")}
                onClick={close}
            />
            <aside
                className={"gh-drawer" + (open ? " is-open" : "")}
                aria-hidden={!open}
                style={vars}
            >
                <div className="gh-drawer__top">
                    <a
                        className="gh__logo"
                        href={homeHref}
                        aria-label={logo}
                        onClick={close}
                    >
                        {logoEl}
                    </a>
                    <button
                        className="gh__toggle"
                        type="button"
                        aria-label="Close menu"
                        onClick={close}
                    >
                        <BurgerIcon open={true} />
                    </button>
                </div>
                <nav className="gh-drawer__links" aria-label="Mobile">
                    {links.map(([label, href]) => (
                        <a key={label} href={href} onClick={close}>
                            {label}
                        </a>
                    ))}
                </nav>
                <div className="gh-drawer__cta">
                    <a
                        className="gh__order"
                        href={orderHref}
                        {...orderTarget}
                        onClick={(e) => onOrder(e, true)}
                    >
                        <span>{orderLabel}</span>
                        <b aria-hidden="true">→</b>
                    </a>
                </div>
            </aside>
        </div>
    )

    return (
        <div
            className="gh-wrap"
            style={{ ...style, background, color: ink, ...vars }}
        >
            <style>{CSS}</style>
            <header className="gh">
                <nav className="gh__nav" aria-label="Primary">
                    {links.map(([label, href]) => (
                        <a key={label} href={href}>
                            {label}
                        </a>
                    ))}
                </nav>
                <a className="gh__logo" href={homeHref} aria-label={logo}>
                    {logoEl}
                </a>
                <div className="gh__actions">
                    <a
                        className="gh__order"
                        href={orderHref}
                        {...orderTarget}
                        onClick={(e) => onOrder(e, false)}
                    >
                        <span>{orderLabel}</span>
                        <b aria-hidden="true">→</b>
                    </a>
                    <button
                        className="gh__toggle"
                        type="button"
                        aria-label={open ? "Close menu" : "Open menu"}
                        aria-expanded={open}
                        onClick={toggle}
                    >
                        <BurgerIcon open={open} />
                    </button>
                </div>
            </header>
            {mounted && typeof document !== "undefined"
                ? createPortal(drawer, document.body)
                : null}
        </div>
    )
}

addPropertyControls(NiteBiteHeader, {
    logoImage: {
        type: ControlType.ResponsiveImage,
        title: "Logo",
        description:
            "Empty = Nitebite logo. Size is fixed: 223px desktop, 160px tablet, 120px phone.",
    },
    logo: {
        type: ControlType.String,
        title: "Brand Name",
        defaultValue: "Nitebite",
    },
    orderLabel: {
        type: ControlType.String,
        title: "Button Label",
        defaultValue: "ORDER NOW",
    },
    orderAction: {
        type: ControlType.Enum,
        title: "Button Opens",
        options: ["sheet", "link"],
        optionTitles: ["Order Sheet", "Link"],
        defaultValue: "sheet",
        displaySegmentedControl: true,
        description:
            "Order Sheet needs an Order Sheet layer on the page; otherwise the link is used.",
    },
    orderHref: {
        type: ControlType.Link,
        title: "Button Link",
        defaultValue: "/menu",
    },
    homeLabel: {
        type: ControlType.String,
        title: "Link 1",
        defaultValue: "HOME",
    },
    homeHref: {
        type: ControlType.Link,
        title: "Link 1 URL",
        defaultValue: "/",
    },
    menuLabel: {
        type: ControlType.String,
        title: "Link 2",
        defaultValue: "MENU",
    },
    menuHref: {
        type: ControlType.Link,
        title: "Link 2 URL",
        defaultValue: "/menu",
    },
    storyLabel: {
        type: ControlType.String,
        title: "Link 3",
        defaultValue: "OUR STORY",
    },
    storyHref: {
        type: ControlType.Link,
        title: "Link 3 URL",
        defaultValue: "/our-story",
    },
    eventsLabel: {
        type: ControlType.String,
        title: "Link 4",
        defaultValue: "EVENTS",
        description: "Empty = hide this link",
    },
    eventsHref: {
        type: ControlType.Link,
        title: "Link 4 URL",
        defaultValue: "/events",
    },
    contactLabel: {
        type: ControlType.String,
        title: "Link 5",
        defaultValue: "CONTACT",
    },
    contactHref: {
        type: ControlType.Link,
        title: "Link 5 URL",
        defaultValue: "/contact",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#000000" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
})
