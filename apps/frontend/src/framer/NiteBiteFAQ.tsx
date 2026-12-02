// NiteBite FAQ accordion. Answers stay in the HTML when closed (good for SEO).
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Item = { question: string; answer: string }
interface Props {
    items: Item[]
    openFirst: boolean
    ink: string
    red: string
    card: string
    style?: React.CSSProperties
}

const DEF: Item[] = [
    {
        question: "Do you take reservations?",
        answer: "We are walk-in for small groups. For 10 or more, book the long table on our Events page and we will hold it for you.",
    },
    {
        question: "Can I order delivery or pickup?",
        answer: "Yes. Tap Order Now to order through Uber Eats, DoorDash or Grubhub, or call ahead and pick it up at the counter.",
    },
    {
        question: "Do you have vegetarian options?",
        answer: "The Veggie Stack is our plant-based smash patty with all the toppings. Fries and shakes are vegetarian too.",
    },
    {
        question: "What about allergies and gluten?",
        answer: "Tell us about allergies when you order. Gluten-free buns are available, but our kitchen is shared, so we cannot guarantee zero cross-contact.",
    },
    {
        question: "Is there parking nearby?",
        answer: "Street parking on Flavor Street and a paid lot one block away. We are a five-minute walk from the subway.",
    },
    {
        question: "Which payments do you accept?",
        answer: "All major cards, Apple Pay and Google Pay. Cash is welcome at the counter.",
    },
    {
        question: "Do you cater events and offices?",
        answer: "Yes — burger bars, sliders and fries for 20 to 200 people. Send a request from the Events page with your date and headcount.",
    },
    {
        question: "Are you open on holidays?",
        answer: "Most holidays, with shorter hours. Check our Instagram the week before for the exact times.",
    },
]

/**
 * @framerIntrinsicWidth 1000
 * @framerIntrinsicHeight 640
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function NiteBiteFAQ(props: Props) {
    const {
        items = DEF,
        openFirst = true,
        ink = "#000000",
        red = "#DA0711",
        card = "#EDE6D7",
        style,
    } = props
    const [open, setOpen] = React.useState<number>(openFirst ? 0 : -1)
    const base = React.useId()
    const css = `
.gq { --ink:${ink}; --red:${red}; --card:${card}; width:100%; display:flex; flex-direction:column; gap:12px; font-family:"Oswald",sans-serif; color:var(--ink); }
.gq__item { background:var(--card); border-radius:16px; overflow:hidden; }
.gq__q { width:100%; display:flex; align-items:center; justify-content:space-between; gap:20px; padding:26px 28px; background:none; border:0; text-align:left; cursor:pointer; color:inherit; font:500 24px "Oswald",sans-serif; text-transform:uppercase; letter-spacing:0.01em; }
.gq__q:hover .gq__icon { background:var(--red); color:#fff; border-color:var(--red); }
.gq__icon { flex:none; width:40px; height:40px; border-radius:999px; border:1.5px solid var(--ink); display:grid; place-items:center; font-size:22px; line-height:1; transition:transform .25s ease, background .2s ease, color .2s ease; }
.gq__item.is-open .gq__icon { transform:rotate(45deg); background:var(--red); color:#fff; border-color:var(--red); }
.gq__a { display:grid; grid-template-rows:0fr; transition:grid-template-rows .3s ease; }
.gq__item.is-open .gq__a { grid-template-rows:1fr; }
.gq__a > div { overflow:hidden; }
.gq__a p { margin:0; padding:0 28px 26px; font-size:20px; line-height:1.4; opacity:.8; max-width:760px; }
@media (max-width: 560px) { .gq__q { font-size:19px; padding:20px; } .gq__a p { font-size:17px; padding:0 20px 20px; } .gq__icon { width:34px; height:34px; } }
`
    return (
        <div className="gq" style={style}>
            <style>{css}</style>
            {(items || []).map((it, i) => {
                const isOpen = open === i
                return (
                    <div
                        key={i}
                        className={"gq__item" + (isOpen ? " is-open" : "")}
                    >
                        <button
                            type="button"
                            className="gq__q"
                            aria-expanded={isOpen}
                            aria-controls={base + "-" + i}
                            onClick={() => setOpen(isOpen ? -1 : i)}
                        >
                            <span>{it.question}</span>
                            <span className="gq__icon" aria-hidden>
                                +
                            </span>
                        </button>
                        <div
                            className="gq__a"
                            id={base + "-" + i}
                            role="region"
                            aria-hidden={!isOpen}
                        >
                            <div>
                                <p>{it.answer}</p>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    )
}

addPropertyControls(NiteBiteFAQ, {
    items: {
        type: ControlType.Array,
        title: "Questions",
        control: {
            type: ControlType.Object,
            controls: {
                question: {
                    type: ControlType.String,
                    title: "Question",
                    defaultValue: "Question?",
                },
                answer: {
                    type: ControlType.String,
                    title: "Answer",
                    displayTextArea: true,
                    defaultValue: "Answer.",
                },
            },
        },
        defaultValue: DEF,
    },
    openFirst: {
        type: ControlType.Boolean,
        title: "Open First",
        defaultValue: true,
    },
    card: { type: ControlType.Color, title: "Card", defaultValue: "#EDE6D7" },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#000000" },
    red: { type: ControlType.Color, title: "Accent", defaultValue: "#DA0711" },
})
