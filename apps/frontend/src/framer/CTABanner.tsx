import { addPropertyControls, ControlType } from "framer"

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function CTABanner(props) {
    const {
        kicker,
        title,
        text,
        buttonLabel,
        buttonLink,
        background,
        ink,
        buttonBg,
        buttonInk,
    } = props
    return (
        <section
            style={{
                width: "100%",
                containerType: "inline-size",
                background,
                color: ink,
                borderRadius: 24,
                boxSizing: "border-box",
            }}
        >
            <style>{`
@import url('https://fonts.googleapis.com/css2?family=Bowlby+One&display=swap');
.gcta{display:flex;align-items:center;justify-content:space-between;gap:32px;padding:56px 64px}
.gcta h2{font-family:'Bowlby One',sans-serif;font-weight:400;margin:0;font-size:clamp(32px,6cqw,64px);line-height:1;text-wrap:balance}
.gcta p{margin:12px 0 0;font-size:18px;line-height:1.5;max-width:520px;opacity:.9}
.gcta .k{font-weight:700;letter-spacing:.12em;font-size:14px;margin-bottom:12px}
.gcta a{flex:none;display:inline-flex;align-items:center;gap:8px;min-height:52px;padding:0 28px;border-radius:999px;font-weight:700;text-decoration:none;transition:background .16s ease-out,color .16s ease-out}
.gcta a span{transition:transform .16s ease-out}
.gcta a:hover span{transform:translateX(4px)}
@container (max-width:760px){.gcta{flex-direction:column;align-items:flex-start;padding:40px 24px}}
`}</style>
            <div className="gcta">
                <div>
                    <div className="k">{kicker}</div>
                    <h2>{title}</h2>
                    <p>{text}</p>
                </div>
                <a
                    href={buttonLink}
                    style={{ background: buttonBg, color: buttonInk }}
                >
                    {buttonLabel} <span>→</span>
                </a>
            </div>
        </section>
    )
}

CTABanner.defaultProps = {
    kicker: "PRIVATE EVENTS",
    title: "PLANNING A PARTY?",
    text: "Birthdays, team lunches or a full buyout — book the long table and we'll keep the flat-top hot.",
    buttonLabel: "BOOK THE LONG TABLE",
    buttonLink: "mailto:hello@nitebite.com",
    background: "#E2231A",
    ink: "#FFF8EA",
    buttonBg: "#FFF8EA",
    buttonInk: "#111111",
}

addPropertyControls(CTABanner, {
    kicker: { type: ControlType.String },
    title: { type: ControlType.String },
    text: { type: ControlType.String, displayTextArea: true },
    buttonLabel: { type: ControlType.String },
    buttonLink: { type: ControlType.Link },
    background: { type: ControlType.Color },
    ink: { type: ControlType.Color },
    buttonBg: { type: ControlType.Color },
    buttonInk: { type: ControlType.Color },
})
