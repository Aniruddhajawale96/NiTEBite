// NiteBite responsive footer — matches the Figma design.
// Uses CSS container queries so it adapts to its own width (works on Framer canvas breakpoints too).
// All link columns are editable in the properties panel. The big wordmark comes from NiteBiteLogo.tsx.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"
function Wordmark({ title = "Nitebite" }: { title?: string }) {
    return <img src="/assets/nitebite-logo-transparent.png" alt={title} style={{ display: "block", width: "100%", height: "auto" }} />
}

type ImageValue = { src?: string; srcSet?: string; alt?: string }
type LinkItem = { label: string; link: string; newTab?: boolean }

type Props = {
    wordmark?: ImageValue
    showWordmark: boolean
    wordmarkBottom: number
    address: string
    email: string
    col1Title: string
    col1Links: LinkItem[]
    col2Title: string
    col2Links: LinkItem[]
    col3Title: string
    col3Links: LinkItem[]
    showNewsletter: boolean
    joinTitle: string
    joinText: string
    placeholder: string
    successText: string
    errorText: string
    background: string
    ink: string
    red: string
    style?: React.CSSProperties
}

const PIN_PATH =
    "M18.003 0.899902C10.1505 0.899902 3.78933 7.2611 3.78933 15.1077C3.78933 25.599 14.001 35.0999 18.003 35.0999C21.9991 35.0999 32.2107 25.599 32.2107 15.1077C32.2107 7.2611 25.8495 0.899902 18.003 0.899902ZM18.003 21.8416C14.4728 21.8533 11.601 19.0106 11.5893 15.4804V15.3873C11.6068 11.8455 14.4961 8.99118 18.0379 9.0145C21.5796 9.03776 24.434 11.9271 24.4107 15.4688C24.3932 18.9931 21.5273 21.8416 18.003 21.8416Z"

const DEF_COL1: LinkItem[] = [
    { label: "HOME", link: "/" },
    { label: "MENU", link: "/menu" },
    { label: "OUR STORY", link: "/our-story" },
    { label: "EVENTS", link: "/events" },
    { label: "FAQ", link: "/faq" },
    { label: "CONTACT", link: "/contact" },
]
const DEF_COL2: LinkItem[] = [
    { label: "INSTAGRAM", link: "https://instagram.com", newTab: true },
    { label: "TIKTOK", link: "https://tiktok.com", newTab: true },
    { label: "YOUTUBE", link: "https://youtube.com", newTab: true },
    { label: "FACEBOOK", link: "https://facebook.com", newTab: true },
]
const DEF_COL3: LinkItem[] = [
    { label: "CAREERS", link: "mailto:jobs@nitebite.com" },
    { label: "FRANCHISE", link: "mailto:franchise@nitebite.com" },
    { label: "PRESS", link: "mailto:press@nitebite.com" },
    { label: "PRIVACY", link: "/privacy" },
    { label: "TERMS", link: "/terms" },
]

const QUICK_LINKS: Record<string, string> = {
    ...Object.fromEntries(DEF_COL1.map((l) => [l.label, l.link])),
    PRIVACY: "/privacy",
    TERMS: "/terms",
}
// These template destinations have no corresponding pages or verified accounts.
const REMOVED_COMPANY = new Set(["CAREERS", "FRANCHISE", "PRESS", "VISIT US"])
function footerLinks(items: LinkItem[]) {
    return (items || [])
        .filter((l) => l && !REMOVED_COMPANY.has(l.label?.trim().toUpperCase()))
        .map((l) => {
            const key = l.label?.trim().toUpperCase()
            const link = QUICK_LINKS[key] || l.link
            const placeholder =
                !link ||
                link === "#" ||
                /^https?:\/\/(www\.)?(instagram|tiktok|youtube|facebook)\.com\/?$/i.test(
                    link
                )
            return { ...l, link: placeholder ? "" : link }
        })
}

/**
 * NiteBite responsive footer
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 560
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function NiteBiteFooter(props: Props) {
    const {
        wordmark,
        showWordmark = true,
        wordmarkBottom = 24,
        address = "123 FLAVOR STREET\nBROOKLYN, NY 11211",
        email = "hello@nitebite.com",
        col1Title = "QUICK LINKS",
        col1Links = DEF_COL1,
        col2Title = "SOCIAL",
        col2Links = DEF_COL2,
        col3Title = "COMPANY",
        col3Links = DEF_COL3,
        showNewsletter = true,
        joinTitle = "JOIN THE NITEBITE CREW",
        joinText = "Get exclusive drops, events and more.",
        placeholder = "Your mail",
        successText = "Thanks for subscribing!",
        errorText = "Please enter a valid email.",
        background = "#FAF3E6",
        ink = "#000000",
        red = "#DA0711",
        style,
    } = props

    const [value, setValue] = React.useState("")
    const [status, setStatus] = React.useState<"idle" | "error" | "success">(
        "idle"
    )
    const messageId = React.useId()
    const hasWordmark = Boolean(wordmark?.src)

    const columns = [
        { title: col1Title, links: footerLinks(col1Links) },
        { title: col2Title, links: footerLinks(col2Links) },
        { title: col3Title, links: footerLinks(col3Links) },
    ].filter((c) => c.title || c.links.length)

    // Template demo only: validation and confirmation, no network request or storage.
    const confirmationText =
        successText === "You're in! Watch your inbox."
            ? "Thanks for subscribing!"
            : successText
    const submit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const input = e.currentTarget.elements.namedItem(
            "email"
        ) as HTMLInputElement
        if (
            !value.trim() ||
            !input.validity.valid ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
        ) {
            setStatus("error")
            input.focus()
            return
        }
        setStatus("success")
        setValue("")
    }

    return (
        <div
            className="gf-wrap"
            style={
                {
                    ...style,
                    height: "auto",
                    background,
                    color: ink,
                    "--bg": background,
                    "--red": red,
                    "--word-bottom": `${Math.max(0, wordmarkBottom)}px`,
                } as React.CSSProperties
            }
        >
            <style>{`
        .gf-wrap { position:relative; width:100%; container-type:inline-size; overflow-x:hidden; overflow-y:visible; }
        .gf { width:100%; padding:96px 48px var(--word-bottom); box-sizing:border-box; font-family:"Oswald",sans-serif; }
        .gf * { box-sizing:border-box; }
        .gf__grid { display:grid; grid-template-columns:1.7fr 1fr 1fr 1fr 1.3fr; column-gap:32px; row-gap:40px; align-items:start; }
        .gf__address { display:flex; gap:20px; align-items:flex-start; }
        .gf__pin { width:36px; height:36px; flex:none; }
        .gf__address p { margin:0; font-size:22px; line-height:1.15; font-weight:600; text-transform:uppercase; white-space:pre-line; }
        .gf__address a { display:inline-block; margin-top:12px; font-size:18px; font-weight:400; color:inherit; text-decoration:none; }
        .gf h3 { margin:0 0 26px; font-size:22px; line-height:1.1; font-weight:600; text-transform:uppercase; }
        .gf__links { display:flex; flex-direction:column; gap:12px; }
        .gf__links a, .gf__links span { font-size:20px; line-height:1.2; font-weight:400; color:inherit; text-decoration:none; text-transform:uppercase; transition:color .15s ease; }
        .gf__links a:hover, .gf__address a:hover { color:var(--red); }
        .gf__join p { margin:-12px 0 0; font-size:20px; line-height:1.3; font-weight:400; }
        .gf__signup { display:flex; align-items:center; margin-top:24px; max-width:320px; height:60px; padding:0 6px 0 22px; border:1.5px solid currentColor; border-radius:999px; transition:border-color .16s ease-out; }
        .gf__signup.is-error { border-color:var(--red); }
        .gf__signup input { flex:1; min-width:0; border:0; outline:0; background:transparent; color:inherit; font-family:inherit; font-size:20px; }
        .gf__signup input::placeholder { color:inherit; opacity:1; }
        .gf__signup button { flex:none; width:48px; height:48px; border:0; border-radius:50%; background:var(--red); color:var(--bg); display:flex; align-items:center; justify-content:center; cursor:pointer; }
        .gf__signup button svg { transition:transform .16s ease-out; }
        .gf__signup button:hover svg { transform:translateX(3px); }
        .gf__msg { margin:14px 0 0; font-size:16px; min-height:20px; text-align:left; }
        .gf__msg.is-error { color:var(--red); }
        .gf__word { position:relative; margin:72px 0 0; width:100%; color:var(--red); line-height:0; }
        .gf__word svg, .gf__word img { display:block; width:100%; height:auto; overflow:visible; }
        @container (max-width: 1100px) {
          .gf { padding:72px 32px var(--word-bottom); }
          .gf__grid { grid-template-columns:repeat(3,1fr); }
          .gf__address, .gf__join { grid-column:1/-1; }
          .gf__join { max-width:420px; }
          .gf__word { margin-top:56px; }
        }
        @container (max-width: 600px) {
          .gf { padding:56px 20px var(--word-bottom); }
          .gf__grid { grid-template-columns:1fr 1fr; row-gap:36px; column-gap:20px; }
          .gf__pin { width:28px; height:28px; }
          .gf__address { gap:14px; }
          .gf__address p, .gf h3 { font-size:18px; }
          .gf__links a, .gf__links span, .gf__join p, .gf__signup input { font-size:17px; }
          .gf__links { gap:10px; }
          .gf h3 { margin-bottom:16px; }
          .gf__signup { height:54px; }
          .gf__signup button { width:44px; height:44px; }
          .gf__word { margin-top:44px; }
        }
      `}</style>

            <footer className="gf">
                <div className="gf__grid">
                    <div className="gf__address">
                        <svg
                            className="gf__pin"
                            viewBox="0 0 36 36"
                            aria-hidden="true"
                        >
                            <path d={PIN_PATH} fill="currentColor" />
                        </svg>
                        <div>
                            <p>{address}</p>
                            {email && <a href={`mailto:${email}`}>{email}</a>}
                        </div>
                    </div>

                    {columns.map((col, ci) => (
                        <nav
                            key={ci}
                            aria-label={col.title || `Links ${ci + 1}`}
                            aria-hidden={!col.links.length || undefined}
                        >
                            {col.title && col.links.length ? (
                                <h3>{col.title}</h3>
                            ) : null}
                            <div className="gf__links">
                                {col.links.map((l, i) =>
                                    l.link ? (
                                        <a
                                            key={i}
                                            href={l.link}
                                            {...(l.newTab
                                                ? {
                                                      target: "_blank",
                                                      rel: "noopener noreferrer",
                                                  }
                                                : {})}
                                        >
                                            {l.label}
                                        </a>
                                    ) : (
                                        <span key={i}>{l.label}</span>
                                    )
                                )}
                            </div>
                        </nav>
                    ))}

                    {showNewsletter && (
                        <div className="gf__join">
                            <h3>{joinTitle}</h3>
                            <p>{joinText}</p>
                            <form
                                className={`gf__signup${status === "error" ? " is-error" : ""}`}
                                onSubmit={submit}
                                aria-label="Newsletter signup"
                                noValidate
                            >
                                <input
                                    aria-label="Your email"
                                    name="email"
                                    autoComplete="email"
                                    aria-invalid={status === "error"}
                                    aria-describedby={messageId}
                                    value={value}
                                    onChange={(e) => {
                                        setValue(e.target.value)
                                        setStatus("idle")
                                    }}
                                    placeholder={placeholder}
                                    type="email"
                                    required
                                />
                                <button aria-label="Subscribe" type="submit">
                                    <svg
                                        width="22"
                                        height="22"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        aria-hidden="true"
                                    >
                                        <path
                                            d="M4 12h15M13 5l7 7-7 7"
                                            stroke="currentColor"
                                            strokeWidth="2.6"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </button>
                            </form>
                            <div
                                id={messageId}
                                className={`gf__msg${status === "error" ? " is-error" : ""}`}
                                role="status"
                                aria-live="polite"
                            >
                                {status === "error"
                                    ? errorText
                                    : status === "success"
                                      ? confirmationText
                                      : ""}
                            </div>
                        </div>
                    )}
                </div>

                {showWordmark && (
                    <div className="gf__word" aria-hidden="true">
                        {hasWordmark ? (
                            <img
                                src={wordmark?.src}
                                srcSet={wordmark?.srcSet}
                                alt=""
                            />
                        ) : (
                            <Wordmark title="NITEBITE" />
                        )}
                    </div>
                )}
            </footer>
        </div>
    )
}

const linkList = (title: string, def: LinkItem[]) => ({
    type: ControlType.Array,
    title,
    control: {
        type: ControlType.Object,
        controls: {
            label: {
                type: ControlType.String,
                title: "Label",
                defaultValue: "LINK",
            },
            link: { type: ControlType.Link, title: "Link" },
            newTab: {
                type: ControlType.Boolean,
                title: "New Tab",
                defaultValue: false,
            },
        },
    },
    defaultValue: def,
})

addPropertyControls(NiteBiteFooter, {
    showWordmark: {
        type: ControlType.Boolean,
        title: "Big Wordmark",
        defaultValue: true,
    },
    wordmark: {
        type: ControlType.ResponsiveImage,
        title: "Custom Wordmark",
        hidden: ({ showWordmark }: any) => !showWordmark,
    },
    wordmarkBottom: {
        type: ControlType.Number,
        title: "Wordmark Bottom",
        defaultValue: 24,
        min: 0,
        max: 160,
        step: 4,
        unit: "px",
        displayStepper: true,
        hidden: ({ showWordmark }: any) => !showWordmark,
    },
    address: {
        type: ControlType.String,
        title: "Address",
        displayTextArea: true,
        defaultValue: "123 FLAVOR STREET\nBROOKLYN, NY 11211",
    },
    email: {
        type: ControlType.String,
        title: "Email",
        defaultValue: "hello@nitebite.com",
    },
    col1Title: {
        type: ControlType.String,
        title: "Column 1 Title",
        defaultValue: "QUICK LINKS",
    },
    col1Links: linkList("Column 1 Links", DEF_COL1),
    col2Title: {
        type: ControlType.String,
        title: "Column 2 Title",
        defaultValue: "SOCIAL",
    },
    col2Links: linkList("Column 2 Links", DEF_COL2),
    col3Title: {
        type: ControlType.String,
        title: "Column 3 Title",
        defaultValue: "COMPANY",
    },
    col3Links: linkList("Column 3 Links", DEF_COL3),
    showNewsletter: {
        type: ControlType.Boolean,
        title: "Newsletter",
        defaultValue: true,
        description:
            "Demo only: validates email and displays a confirmation. No emails are sent or stored.",
    },
    joinTitle: {
        type: ControlType.String,
        title: "Newsletter Title",
        defaultValue: "JOIN THE NITEBITE CREW",
    },
    joinText: {
        type: ControlType.String,
        title: "Newsletter Text",
        defaultValue: "Get exclusive drops, events and more.",
    },
    placeholder: {
        type: ControlType.String,
        title: "Input Placeholder",
        defaultValue: "Your mail",
    },
    successText: {
        type: ControlType.String,
        title: "Success Text",
        defaultValue: "Thanks for subscribing!",
    },
    errorText: {
        type: ControlType.String,
        title: "Error Text",
        defaultValue: "Please enter a valid email.",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#000000" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
} as any)
