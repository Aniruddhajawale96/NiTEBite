// NiteBite event enquiry form.
// Sends to a webhook (Zapier, Make, Formspree…) when "Webhook URL" is set,
// otherwise opens the visitor's mail app with a ready-made email to "Send To".
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

interface Props {
    kicker: string
    title: string
    text: string
    note: string
    sendTo: string
    webhookUrl: string
    eventTypes: string[]
    buttonLabel: string
    successTitle: string
    successText: string
    background: string
    ink: string
    red: string
    field: string
    style?: React.CSSProperties
}

/**
 * @framerIntrinsicWidth 1376
 * @framerIntrinsicHeight 640
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function EventEnquiry(props: Props) {
    const {
        kicker = "BOOK THE LONG TABLE",
        title = "TELL US ABOUT YOUR PARTY",
        text = "Share the date, the crew size and what you are celebrating. We reply within one working day with options and a set menu.",
        note = "No deposit to send a request.",
        sendTo = "hello@nitebite.com",
        webhookUrl = "",
        eventTypes = [
            "Birthday",
            "Team lunch",
            "Full buyout",
            "Catering",
            "Something else",
        ],
        buttonLabel = "SEND REQUEST",
        successTitle = "REQUEST SENT!",
        successText = "Thanks — we will get back to you within one working day.",
        background = "#EDE6D7",
        ink = "#000000",
        red = "#DA0711",
        field = "#FAF3E6",
        style,
    } = props
    const [status, setStatus] = React.useState<
        "idle" | "sending" | "success" | "error"
    >("idle")
    const [error, setError] = React.useState("")
    const uid = React.useId()

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        const form = e.currentTarget
        if (!form.checkValidity()) {
            form.reportValidity()
            return
        }
        const data = Object.fromEntries(new FormData(form).entries()) as Record<
            string,
            string
        >
        setError("")
        if (webhookUrl) {
            setStatus("sending")
            try {
                const res = await fetch(webhookUrl, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...data,
                        source:
                            typeof window !== "undefined"
                                ? window.location.href
                                : "",
                    }),
                })
                if (!res.ok) throw new Error(String(res.status))
                setStatus("success")
            } catch {
                setStatus("error")
                setError("Something went wrong. Please try again or email us.")
            }
            return
        }
        const lines = [
            "Name: " + (data.name || ""),
            "Email: " + (data.email || ""),
            "Phone: " + (data.phone || ""),
            "Date: " + (data.date || ""),
            "Guests: " + (data.guests || ""),
            "Event: " + (data.type || ""),
            "",
            data.message || "",
        ]
        const subject =
            "Event request — " +
            (data.type || "Party") +
            " · " +
            (data.date || "")
        window.location.href =
            "mailto:" +
            sendTo +
            "?subject=" +
            encodeURIComponent(subject) +
            "&body=" +
            encodeURIComponent(lines.join("\n"))
        setStatus("success")
    }

    const css = `
.ge { --ink:${ink}; --red:${red}; --bg:${background}; --field:${field}; width:100%; box-sizing:border-box; background:var(--bg); color:var(--ink); border-radius:16px; padding:48px; display:grid; grid-template-columns: minmax(0,0.9fr) minmax(0,1.3fr); gap:48px; font-family:"Oswald",sans-serif; }
.ge * { box-sizing:border-box; }
.ge__kicker { color:var(--red); font-size:18px; letter-spacing:0.04em; text-transform:uppercase; margin:0 0 14px; }
.ge__title { font-family:"Bowlby One SC",sans-serif; font-size:52px; line-height:0.95; letter-spacing:-0.02em; margin:0 0 20px; text-transform:uppercase; }
.ge__text { font-size:20px; line-height:1.35; margin:0 0 16px; opacity:.8; }
.ge__note { font-size:16px; text-transform:uppercase; letter-spacing:0.03em; margin:0; display:flex; align-items:center; gap:8px; }
.ge__note:before { content:""; width:8px; height:8px; border-radius:99px; background:var(--red); }
.ge__form { display:grid; grid-template-columns:1fr 1fr; gap:16px; align-content:start; }
.ge__f { display:flex; flex-direction:column; gap:6px; min-width:0; }
.ge__f--full { grid-column:1 / -1; }
.ge__f span { font-size:15px; text-transform:uppercase; letter-spacing:0.04em; }
.ge input, .ge select, .ge textarea { width:100%; font:400 18px "Oswald",sans-serif; color:var(--ink); background:var(--field); border:1.5px solid var(--ink); border-radius:14px; padding:12px 16px; outline:none; appearance:none; -webkit-appearance:none; }
.ge select { background-image:linear-gradient(45deg,transparent 50%,var(--ink) 50%),linear-gradient(135deg,var(--ink) 50%,transparent 50%); background-position:calc(100% - 22px) 50%,calc(100% - 16px) 50%; background-size:6px 6px; background-repeat:no-repeat; padding-right:40px; }
.ge textarea { min-height:120px; resize:vertical; }
.ge input:focus, .ge select:focus, .ge textarea:focus { border-color:var(--red); box-shadow:0 0 0 3px color-mix(in srgb, var(--red) 18%, transparent); }
.ge__actions { grid-column:1 / -1; display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
.ge__btn { display:inline-flex; align-items:center; gap:10px; height:56px; padding:0 28px; border:0; border-radius:999px; background:var(--red); color:#fff; font:500 20px "Oswald",sans-serif; text-transform:uppercase; letter-spacing:0.02em; cursor:pointer; transition:transform .15s ease, filter .15s ease; }
.ge__btn:hover { filter:brightness(1.08); }
.ge__btn:active { transform:scale(.98); }
.ge__btn[disabled] { opacity:.6; cursor:default; }
.ge__err { color:var(--red); font-size:16px; margin:0; }
.ge__ok { grid-column:1 / -1; background:var(--field); border:1.5px solid var(--ink); border-radius:16px; padding:32px; }
.ge__ok h3 { font-family:"Bowlby One SC",sans-serif; font-size:40px; margin:0 0 10px; color:var(--red); }
.ge__ok p { font-size:20px; margin:0 0 18px; }
.ge__again { background:none; border:0; padding:0; font:500 18px "Oswald",sans-serif; text-transform:uppercase; text-decoration:underline; color:var(--ink); cursor:pointer; }
@media (max-width: 960px) { .ge { grid-template-columns:1fr; padding:32px; gap:28px; } .ge__title { font-size:40px; } }
@media (max-width: 560px) { .ge { padding:24px 20px; } .ge__form { grid-template-columns:1fr; } .ge__title { font-size:34px; } .ge__text { font-size:18px; } .ge__btn { width:100%; justify-content:center; } }
`
    return (
        <div className="ge" style={style}>
            <style>{css}</style>
            <div>
                <p className="ge__kicker">{kicker}</p>
                <h2 className="ge__title">{title}</h2>
                <p className="ge__text">{text}</p>
                {note ? <p className="ge__note">{note}</p> : null}
            </div>
            {status === "success" ? (
                <div className="ge__ok" role="status">
                    <h3>{successTitle}</h3>
                    <p>{successText}</p>
                    <button
                        type="button"
                        className="ge__again"
                        onClick={() => setStatus("idle")}
                    >
                        Send another request
                    </button>
                </div>
            ) : (
                <form
                    className="ge__form"
                    onSubmit={onSubmit}
                    noValidate
                    aria-describedby={error ? uid + "-err" : undefined}
                >
                    <label className="ge__f">
                        <span>Name *</span>
                        <input
                            name="name"
                            required
                            autoComplete="name"
                            placeholder="Your name"
                        />
                    </label>
                    <label className="ge__f">
                        <span>Email *</span>
                        <input
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            placeholder="you@mail.com"
                        />
                    </label>
                    <label className="ge__f">
                        <span>Phone</span>
                        <input
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="(718) 555-0142"
                        />
                    </label>
                    <label className="ge__f">
                        <span>Date *</span>
                        <input name="date" type="date" required />
                    </label>
                    <label className="ge__f">
                        <span>Guests *</span>
                        <input
                            name="guests"
                            type="number"
                            min={2}
                            max={500}
                            required
                            placeholder="12"
                        />
                    </label>
                    <label className="ge__f">
                        <span>Event</span>
                        <select name="type" defaultValue={eventTypes[0]}>
                            {(eventTypes || []).map((t) => (
                                <option key={t} value={t}>
                                    {t}
                                </option>
                            ))}
                        </select>
                    </label>
                    <label className="ge__f ge__f--full">
                        <span>Anything else?</span>
                        <textarea
                            name="message"
                            placeholder="Time, dietary needs, cake, music…"
                        />
                    </label>
                    <div className="ge__actions">
                        <button
                            className="ge__btn"
                            type="submit"
                            disabled={status === "sending"}
                        >
                            {status === "sending" ? "SENDING…" : buttonLabel}{" "}
                            <span aria-hidden>→</span>
                        </button>
                        {error ? (
                            <p
                                className="ge__err"
                                id={uid + "-err"}
                                role="alert"
                            >
                                {error}
                            </p>
                        ) : null}
                    </div>
                </form>
            )}
        </div>
    )
}

addPropertyControls(EventEnquiry, {
    kicker: {
        type: ControlType.String,
        title: "Kicker",
        defaultValue: "BOOK THE LONG TABLE",
    },
    title: {
        type: ControlType.String,
        title: "Title",
        defaultValue: "TELL US ABOUT YOUR PARTY",
    },
    text: {
        type: ControlType.String,
        title: "Text",
        displayTextArea: true,
        defaultValue:
            "Share the date, the crew size and what you are celebrating. We reply within one working day with options and a set menu.",
    },
    note: {
        type: ControlType.String,
        title: "Note",
        defaultValue: "No deposit to send a request.",
    },
    sendTo: {
        type: ControlType.String,
        title: "Send To",
        defaultValue: "hello@nitebite.com",
        description: "Email used when no webhook is set.",
    },
    webhookUrl: {
        type: ControlType.String,
        title: "Webhook URL",
        defaultValue: "",
        description:
            "Optional. Zapier, Make or Formspree endpoint (POST JSON).",
    },
    eventTypes: {
        type: ControlType.Array,
        title: "Event Types",
        control: { type: ControlType.String },
        defaultValue: [
            "Birthday",
            "Team lunch",
            "Full buyout",
            "Catering",
            "Something else",
        ],
    },
    buttonLabel: {
        type: ControlType.String,
        title: "Button",
        defaultValue: "SEND REQUEST",
    },
    successTitle: {
        type: ControlType.String,
        title: "Success Title",
        defaultValue: "REQUEST SENT!",
    },
    successText: {
        type: ControlType.String,
        title: "Success Text",
        defaultValue:
            "Thanks — we will get back to you within one working day.",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#EDE6D7",
    },
    field: {
        type: ControlType.Color,
        title: "Fields",
        defaultValue: "#FAF3E6",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#000000" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
})
