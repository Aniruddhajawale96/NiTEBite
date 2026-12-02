// NITEBITE "How do you want it?" order sheet.
// Put ONE instance on a page. It opens when:
// - a NITEBITE button set to "Order Sheet" is clicked (header, hero, product page), or
// - any link to "#order" is clicked (e.g. native Framer buttons).
// Desktop: centered card. Mobile: bottom sheet. Delivery apps + pickup (call / directions).
// Opened from a product page, the kicker shows the item name ("ORDER · THE NITEBITE").
// Empty links are hidden, so it works for any restaurant.
import * as React from "react"
import { useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { addPropertyControls, ControlType, RenderTarget } from "framer"

type Service = { name: string; link: string; note: string; color: string }

const DEF_SERVICES: Service[] = [
    {
        name: "Uber Eats",
        link: "https://www.ubereats.com/",
        note: "Delivery · 25–35 min",
        color: "#06C167",
    },
    {
        name: "DoorDash",
        link: "https://www.doordash.com/",
        note: "Delivery · 25–40 min",
        color: "#FF3008",
    },
    {
        name: "Grubhub",
        link: "https://www.grubhub.com/",
        note: "Delivery · 30–45 min",
        color: "#FF8000",
    },
]

type Props = {
    kicker: string
    title: string
    services: Service[]
    pickupLabel: string
    phone: string
    directionsLink: string
    footnote: string
    previewOpen: boolean
    background: string
    ink: string
    red: string
    style?: React.CSSProperties
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=League+Gothic&family=Oswald:wght@400;500;600&display=swap');
.os-overlay { position:fixed; inset:0; z-index:10000; background:rgba(17,17,17,.55); display:flex; align-items:center; justify-content:center; padding:24px; opacity:0; pointer-events:none; transition:opacity .2s ease-out; font-family:"Oswald",sans-serif; }
.os-overlay.is-open { opacity:1; pointer-events:auto; }
.os { position:relative; width:min(480px,100%); max-height:calc(100dvh - 48px); overflow:auto; background:var(--bg); color:var(--ink); border-radius:24px; padding:32px 28px 28px; box-shadow:0 40px 80px -30px rgba(0,0,0,.5); transform:translateY(16px) scale(.97); transition:transform .32s cubic-bezier(.22,1,.36,1); box-sizing:border-box; }
.os * { box-sizing:border-box; }
.os-overlay.is-open .os { transform:none; }
.os__close { position:absolute; top:14px; right:14px; width:40px; height:40px; border-radius:50%; border:0; background:transparent; color:var(--ink); font-size:26px; line-height:1; cursor:pointer; transition:background .16s ease-out; }
.os__close:hover { background:rgba(0,0,0,.07); }
.os__kicker { margin:0 0 6px; padding-right:40px; font-weight:600; font-size:14px; letter-spacing:.08em; text-transform:uppercase; color:var(--red); }
.os__title { margin:0 0 22px; font-family:"League Gothic",sans-serif; font-weight:400; font-size:52px; line-height:.92; text-transform:uppercase; }
.os__list { display:flex; flex-direction:column; gap:10px; }
.os__svc { display:flex; align-items:center; gap:14px; min-height:68px; padding:12px 18px 12px 14px; border:2px solid var(--ink); border-radius:18px; background:#fff; color:var(--ink); text-decoration:none; transition:transform .12s ease-out, box-shadow .16s ease-out; }
.os__svc:hover { transform:translateY(-2px); box-shadow:0 4px 0 var(--ink); }
.os__svc:active { transform:translateY(0); box-shadow:none; }
.os__dot { flex:none; width:40px; height:40px; border-radius:12px; display:flex; align-items:center; justify-content:center; color:#fff; font-weight:600; font-size:18px; }
.os__txt { flex:1; display:flex; flex-direction:column; gap:2px; min-width:0; }
.os__name { font-weight:600; font-size:20px; line-height:1.1; }
.os__note { font-weight:400; font-size:14px; opacity:.6; }
.os__arrow { flex:none; font-size:20px; transition:transform .16s ease-out; }
.os__svc:hover .os__arrow { transform:translate(3px,-3px); }
.os__sep { display:flex; align-items:center; gap:12px; margin:22px 0 12px; font-weight:600; font-size:13px; letter-spacing:.08em; text-transform:uppercase; opacity:.55; }
.os__sep::before, .os__sep::after { content:""; flex:1; height:1px; background:currentColor; opacity:.35; }
.os__pickup { display:grid; grid-template-columns:1fr 1fr; gap:10px; }
.os__btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; min-height:52px; padding:0 18px; border-radius:999px; border:2px solid var(--ink); color:var(--ink); background:transparent; font-weight:600; font-size:16px; text-decoration:none; text-transform:uppercase; transition:background .16s ease-out, color .16s ease-out; }
.os__btn:hover { background:var(--ink); color:var(--bg); }
.os__btn--red { background:var(--red); border-color:var(--red); color:var(--bg); }
.os__btn--red:hover { background:var(--ink); border-color:var(--ink); }
.os__foot { margin:18px 0 0; text-align:center; font-size:13px; opacity:.55; }
.os-canvas { display:inline-flex; align-items:center; gap:8px; padding:8px 14px; border-radius:999px; border:1.5px dashed currentColor; font:600 13px/1 "Oswald",sans-serif; opacity:.6; }
@media (max-width: 600px) {
  .os-overlay { align-items:flex-end; padding:0; }
  .os { width:100%; max-height:92dvh; border-radius:24px 24px 0 0; padding:28px 20px calc(72px + env(safe-area-inset-bottom)); transform:translateY(100%); }
  .os::before { content:""; position:absolute; top:10px; left:50%; width:44px; height:5px; margin-left:-22px; border-radius:3px; background:currentColor; opacity:.2; }
  .os__title { font-size:44px; }
  .os__pickup { grid-template-columns:1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .os-overlay, .os { transition:none; }
}
`

/**
 * NITEBITE Order Sheet
 * @framerIntrinsicWidth 240
 * @framerIntrinsicHeight 40
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function OrderSheet(props: Props) {
    const {
        kicker = "ORDER NITEBITE",
        title = "How do you want it?",
        services = DEF_SERVICES,
        pickupLabel = "or pick it up",
        phone = "+1 (718) 555-0123",
        directionsLink = "https://maps.google.com/?q=123+Flavor+Street+Brooklyn+NY",
        footnote = "Prices and delivery times may vary by app.",
        previewOpen = false,
        background = "#FAF3E6",
        ink = "#111111",
        red = "#DA0711",
        style,
    } = props

    const isCanvas = RenderTarget.current() === RenderTarget.canvas
    const [open, setOpen] = useState(false)
    const [item, setItem] = useState("")
    const [mounted, setMounted] = useState(false)
    const closeRef = useRef<HTMLButtonElement>(null)
    const lastFocus = useRef<HTMLElement | null>(null)
    const shown = open || (isCanvas && previewOpen)

    useEffect(() => setMounted(true), [])

    useEffect(() => {
        if (isCanvas || typeof document === "undefined") return
        // NITEBITE buttons fire a cancelable "nitebite:order" event; cancelling it tells them the sheet handled it.
        const onEvent = (e: Event) => {
            e.preventDefault()
            const detail = (e as CustomEvent).detail
            setItem(detail && detail.item ? String(detail.item) : "")
            lastFocus.current = (document.activeElement as HTMLElement) || null
            setOpen(true)
        }
        // Any plain link to "#order" also opens the sheet.
        const onClick = (e: MouseEvent) => {
            const a = (e.target as HTMLElement | null)?.closest?.("a")
            if (!a) return
            const href = a.getAttribute("href") || ""
            if (href === "#order" || href.endsWith("/#order")) {
                e.preventDefault()
                e.stopPropagation()
                lastFocus.current = a as HTMLElement
                setItem("")
                setOpen(true)
            }
        }
        window.addEventListener("nitebite:order", onEvent)
        document.addEventListener("click", onClick, true)
        if (window.location.hash === "#order") setOpen(true)
        return () => {
            window.removeEventListener("nitebite:order", onEvent)
            document.removeEventListener("click", onClick, true)
        }
    }, [isCanvas])

    // Esc to close, lock page scroll, focus management.
    useEffect(() => {
        if (!open || typeof document === "undefined") return
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
        document.addEventListener("keydown", onKey)
        const prev = document.body.style.overflow
        document.body.style.overflow = "hidden"
        const t = setTimeout(() => closeRef.current?.focus(), 50)
        return () => {
            document.removeEventListener("keydown", onKey)
            document.body.style.overflow = prev
            clearTimeout(t)
            lastFocus.current?.focus?.()
        }
    }, [open])

    const list = (services || []).filter((s) => s && s.name && s.link)
    const tel = phone ? "tel:" + phone.replace(/[^\d+]/g, "") : ""
    const vars = {
        "--bg": background,
        "--ink": ink,
        "--red": red,
    } as React.CSSProperties
    const kickerText = item ? `ORDER · ${item}` : kicker

    const sheet = (
        <div
            className={"os-overlay" + (shown ? " is-open" : "")}
            style={vars}
            onClick={() => setOpen(false)}
            aria-hidden={!shown}
        >
            <div
                className="os"
                role="dialog"
                aria-modal="true"
                aria-labelledby="os-title"
                onClick={(e) => e.stopPropagation()}
            >
                <button
                    ref={closeRef}
                    type="button"
                    className="os__close"
                    aria-label="Close"
                    onClick={() => setOpen(false)}
                >
                    ×
                </button>
                {kickerText ? <p className="os__kicker">{kickerText}</p> : null}
                <h2 className="os__title" id="os-title">
                    {title}
                </h2>
                {list.length ? (
                    <div className="os__list">
                        {list.map((s, i) => (
                            <a
                                key={i}
                                className="os__svc"
                                href={s.link}
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <span
                                    className="os__dot"
                                    style={{ background: s.color || ink }}
                                    aria-hidden="true"
                                >
                                    {s.name.trim().charAt(0).toUpperCase()}
                                </span>
                                <span className="os__txt">
                                    <span className="os__name">{s.name}</span>
                                    {s.note ? (
                                        <span className="os__note">
                                            {s.note}
                                        </span>
                                    ) : null}
                                </span>
                                <span className="os__arrow" aria-hidden="true">
                                    ↗
                                </span>
                            </a>
                        ))}
                    </div>
                ) : null}
                {tel || directionsLink ? (
                    <>
                        {pickupLabel ? (
                            <div className="os__sep">{pickupLabel}</div>
                        ) : null}
                        <div className="os__pickup">
                            {tel ? (
                                <a className="os__btn os__btn--red" href={tel}>
                                    Call to order
                                </a>
                            ) : null}
                            {directionsLink ? (
                                <a
                                    className="os__btn"
                                    href={directionsLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                >
                                    Directions
                                </a>
                            ) : null}
                        </div>
                    </>
                ) : null}
                {footnote ? <p className="os__foot">{footnote}</p> : null}
            </div>
        </div>
    )

    return (
        <div style={{ ...style, ...vars, color: ink }}>
            <style>{CSS}</style>
            {isCanvas ? (
                <span className="os-canvas">
                    Order Sheet · opens from ORDER NOW buttons
                </span>
            ) : null}
            {mounted && typeof document !== "undefined"
                ? createPortal(
                      <div style={vars}>
                          <style>{CSS}</style>
                          {sheet}
                      </div>,
                      document.body
                  )
                : null}
        </div>
    )
}

addPropertyControls(OrderSheet, {
    previewOpen: {
        type: ControlType.Boolean,
        title: "Preview Open",
        defaultValue: false,
        description:
            "Canvas only. On the live site the sheet opens from ORDER NOW buttons and links to #order.",
    },
    kicker: {
        type: ControlType.String,
        title: "Kicker",
        defaultValue: "ORDER NITEBITE",
    },
    title: {
        type: ControlType.String,
        title: "Title",
        defaultValue: "How do you want it?",
    },
    services: {
        type: ControlType.Array,
        title: "Delivery Apps",
        maxCount: 6,
        control: {
            type: ControlType.Object,
            controls: {
                name: {
                    type: ControlType.String,
                    title: "Name",
                    defaultValue: "Uber Eats",
                },
                link: {
                    type: ControlType.String,
                    title: "Link",
                    defaultValue: "https://www.ubereats.com/",
                },
                note: {
                    type: ControlType.String,
                    title: "Note",
                    defaultValue: "Delivery · 25–35 min",
                },
                color: {
                    type: ControlType.Color,
                    title: "Color",
                    defaultValue: "#06C167",
                },
            },
        },
        defaultValue: DEF_SERVICES,
    },
    pickupLabel: {
        type: ControlType.String,
        title: "Pickup Label",
        defaultValue: "or pick it up",
    },
    phone: {
        type: ControlType.String,
        title: "Phone",
        defaultValue: "+1 (718) 555-0123",
        description: "Empty = hide Call button",
    },
    directionsLink: {
        type: ControlType.String,
        title: "Directions Link",
        defaultValue:
            "https://maps.google.com/?q=123+Flavor+Street+Brooklyn+NY",
        description: "Empty = hide Directions button",
    },
    footnote: {
        type: ControlType.String,
        title: "Footnote",
        defaultValue: "Prices and delivery times may vary by app.",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#111111" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
} as any)
