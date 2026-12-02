// NiteBite product page (Shake Shack-style allergens + full nutrition table).
// 100% CMS-driven: put it on the Menu Detail Page (/menu/:slug) and bind every
// content property (Name, Price, Image, Description, Allergens, nutrition…) to the
// matching CMS field. No data lives in code.
// ORDER NOW opens the NITEBITE Order Sheet (if one is on the page), otherwise follows the Order Link.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type ImageValue = { src?: string; srcSet?: string; alt?: string }
type Cat = { label: string; anchor: string }

const DEFAULT_CATS: Cat[] = [
    { label: "Classic Maggi", anchor: "burgers" },
    { label: "Cheesy Maggi", anchor: "chicken" },
    { label: "Spicy Maggi", anchor: "fries" },
    { label: "Classic Fries", anchor: "ice-cream" },
    { label: "Loaded Fries", anchor: "shakes" },
    { label: "Seasoned Fries", anchor: "drinks" },
]

// Ask the page's Order Sheet to open. Returns true if a sheet handled it.
function requestOrderSheet(item?: string): boolean {
    if (typeof window === "undefined") return false
    const ev = new CustomEvent("nitebite:order", {
        cancelable: true,
        detail: { item },
    })
    window.dispatchEvent(ev)
    return ev.defaultPrevented
}

type Props = {
    name: string
    price: string
    description: string
    image?: ImageValue
    imageAlt: string
    badge: string
    category: string
    allergens: string
    weight: number
    kcal: number
    kj: number
    protein: number
    carbs: number
    sugars: number
    fats: number
    unsatFats: number
    satFats: number
    fiber: number
    salt: number
    showNutrition: boolean
    nutritionTitle: string
    nutritionNote: string
    categories: Cat[]
    showCategories: boolean
    backLabel: string
    orderLabel: string
    orderAction: string
    orderLink: string
    menuLink: string
    background: string
    band: string
    ink: string
    accent: string
    card: string
    style?: React.CSSProperties
}

function fmt(v: number | undefined) {
    const n = typeof v === "number" && isFinite(v) ? v : 0
    return String(Math.round(n * 100) / 100)
}

/**
 * NiteBite Product Detail
 * @framerIntrinsicWidth 1440
 * @framerIntrinsicHeight 1400
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function ProductDetail(props: Props) {
    const {
        name = "The Nitebite",
        price = "$8.90",
        description = "A juicy beef patty with American cheese, seared onions, crunchy pickles and our signature NITEBITE sauce in a toasted sesame bun.",
        image,
        imageAlt = "",
        badge = "",
        category = "Classic Maggi",
        allergens = "Gluten, Milk, Egg, Soy, Mustard, Sesame seeds",
        weight = 245,
        kcal = 720,
        kj = 3012,
        protein = 34,
        carbs = 41,
        sugars = 7,
        fats = 47,
        unsatFats = 24,
        satFats = 16,
        fiber = 2.3,
        salt = 2.6,
        showNutrition = true,
        nutritionTitle = "NUTRITION",
        nutritionNote = "Nutrition values are estimates for demo purposes.",
        categories = DEFAULT_CATS,
        showCategories = true,
        backLabel = "Back to menu",
        orderLabel = "ORDER NOW",
        orderAction = "sheet",
        orderLink = "/menu",
        menuLink = "/menu",
        background = "#FAF3E6",
        band = "#DA0711",
        ink = "#000000",
        accent = "#DA0711",
        card = "#EDE6D7",
        style,
    } = props

    const noAllergens =
        !allergens || !allergens.trim() || /no major/i.test(allergens)
    const cats = categories && categories.length ? categories : DEFAULT_CATS
    const activeCat = (category || "").trim().toLowerCase()

    const onOrder = (e: React.MouseEvent) => {
        if (orderAction === "sheet" && requestOrderSheet(name))
            e.preventDefault()
    }

    const rows: [string, number, string, boolean][] = [
        ["Weight", weight, "g", false],
        ["Energy", kcal, "kcal", false],
        ["Energy", kj, "kJ", false],
        ["Protein", protein, "g", false],
        ["Carbohydrates", carbs, "g", false],
        ["of which sugars", sugars, "g", true],
        ["Fats", fats, "g", false],
        ["of which unsaturated", unsatFats, "g", true],
        ["of which saturated", satFats, "g", true],
        ["Fiber", fiber, "g", false],
        ["Salt", salt, "g", false],
    ]

    return (
        <div
            className="pd-wrap"
            style={
                {
                    ...style,
                    background,
                    color: ink,
                    "--bg": background,
                    "--band": band,
                    "--ink": ink,
                    "--accent": accent,
                    "--card": card,
                } as React.CSSProperties
            }
        >
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bowlby+One+SC&family=Oswald:wght@300;400;600;700&display=swap');
        .pd-wrap { position:relative; width:100%; container-type:inline-size; font-family:"Oswald",sans-serif; }
        .pd-wrap * { box-sizing:border-box; }
        .pd-top { display:flex; flex-direction:column; gap:20px; padding:24px 32px 32px; }
        .pd-cats { display:flex; gap:10px; overflow-x:auto; scrollbar-width:none; }
        .pd-cats::-webkit-scrollbar { display:none; }
        .pd-pill { flex:none; display:inline-flex; align-items:center; min-height:44px; padding:10px 18px; border:1.5px solid var(--ink); border-radius:999px; color:var(--ink); text-decoration:none; font-weight:600; font-size:16px; white-space:nowrap; transition:background .18s ease-out, color .18s ease-out, border-color .18s ease-out; }
        .pd-pill:hover { border-color:var(--accent); color:var(--accent); }
        .pd-pill.is-active { background:var(--accent); border-color:var(--accent); color:var(--bg); }
        .pd-back { align-self:flex-start; display:inline-flex; align-items:center; gap:10px; min-height:44px; padding:10px 20px 10px 14px; border-radius:999px; background:var(--card); color:var(--ink); text-decoration:none; font-weight:600; font-size:16px; }
        .pd-back b { transition:transform .16s ease-out; display:inline-block; }
        .pd-back:hover b { transform:translateX(-4px); }
        .pd-band { position:relative; width:100%; background:var(--band); display:flex; justify-content:center; align-items:center; padding:48px 24px; min-height:420px; overflow:hidden; }
        .pd-band img { width:min(560px,80cqw); height:auto; max-height:520px; object-fit:contain; filter:drop-shadow(0 30px 40px rgba(0,0,0,.25)); animation:pd-in .45s cubic-bezier(.22,1,.36,1) both; }
        .pd-band__empty { color:var(--bg); font-weight:600; letter-spacing:.06em; opacity:.8; }
        @keyframes pd-in { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        .pd-main { max-width:760px; margin:0 auto; padding:56px 24px 24px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:18px; }
        .pd-badge { display:inline-flex; align-items:center; height:34px; padding:0 14px; border-radius:999px; background:var(--accent); color:var(--bg); font-weight:700; font-size:14px; }
        .pd-title { margin:0; font-family:"Bowlby One SC",sans-serif; font-weight:400; font-size:clamp(40px,7cqw,88px); line-height:.92; letter-spacing:-0.04em; word-break:keep-all; overflow-wrap:normal; text-wrap:balance; }
        .pd-meta { display:flex; gap:14px; align-items:baseline; justify-content:center; flex-wrap:wrap; font-size:20px; }
        .pd-price { font-weight:700; color:var(--accent); font-size:28px; }
        .pd-kcal { font-weight:400; opacity:.75; }
        .pd-desc { margin:0; font-weight:300; font-size:20px; line-height:1.45; max-width:600px; }
        .pd-contains { margin:0; font-size:18px; line-height:1.4; }
        .pd-contains strong { font-weight:700; }
        .pd-order { margin-top:8px; display:inline-flex; align-items:center; gap:14px; min-height:56px; padding:16px 30px; border-radius:999px; background:var(--accent); color:var(--bg); text-decoration:none; font-weight:600; font-size:18px; cursor:pointer; }
        .pd-order b { display:inline-block; transition:transform .16s ease-out; }
        .pd-order:hover b { transform:translateX(4px); }
        .pd-nutri { max-width:760px; margin:24px auto 0; padding:0 24px 80px; }
        .pd-nutri h2 { margin:0 0 6px; font-family:"Bowlby One SC",sans-serif; font-weight:400; font-size:28px; letter-spacing:-0.03em; }
        .pd-nutri__sub { margin:0 0 18px; font-size:16px; opacity:.7; }
        .pd-row { display:flex; justify-content:space-between; gap:16px; padding:12px 0; border-bottom:1px solid rgba(0,0,0,.12); font-size:18px; }
        .pd-row.is-sub span:first-child { padding-left:16px; opacity:.75; }
        .pd-row span:last-child { font-weight:600; white-space:nowrap; }
        .pd-note { margin:16px 0 0; font-size:14px; opacity:.6; }
        @container (max-width: 900px) { .pd-band { min-height:340px; } }
        @container (max-width: 600px) {
          .pd-top { padding:16px 16px 24px; }
          .pd-pill { font-size:14px; padding:9px 14px; }
          .pd-band { min-height:260px; padding:32px 16px; }
          .pd-main { padding:40px 16px 16px; }
          .pd-desc { font-size:18px; }
          .pd-contains { font-size:16px; }
          .pd-order { width:100%; justify-content:center; }
          .pd-nutri { padding:0 16px 56px; }
          .pd-row { font-size:16px; }
        }
      `}</style>

            <div className="pd-top">
                {showCategories && (
                    <nav className="pd-cats" aria-label="Menu categories">
                        {cats.map((c) => (
                            <a
                                key={c.anchor + c.label}
                                className={
                                    "pd-pill" +
                                    (c.label.trim().toLowerCase() === activeCat
                                        ? " is-active"
                                        : "")
                                }
                                href={`${menuLink}#${c.anchor}`}
                            >
                                {c.label.toUpperCase()}
                            </a>
                        ))}
                    </nav>
                )}
                <a className="pd-back" href={menuLink}>
                    <b aria-hidden="true">←</b> {backLabel}
                </a>
            </div>

            <div className="pd-band">
                {image?.src ? (
                    <img
                        src={image.src}
                        srcSet={image.srcSet}
                        alt={imageAlt || image.alt || name}
                    />
                ) : (
                    <span className="pd-band__empty">PHOTO COMING SOON</span>
                )}
            </div>

            <section className="pd-main">
                {badge ? <span className="pd-badge">{badge}</span> : null}
                <h1 className="pd-title">{name}</h1>
                <div className="pd-meta">
                    {price ? <span className="pd-price">{price}</span> : null}
                    {showNutrition && (kcal || weight) ? (
                        <span className="pd-kcal">
                            {fmt(kcal)} kcal · {fmt(weight)} g
                        </span>
                    ) : null}
                </div>
                {description ? <p className="pd-desc">{description}</p> : null}
                <p className="pd-contains">
                    {noAllergens ? (
                        <strong>No major allergens</strong>
                    ) : (
                        <>
                            Recipe information: <strong>{allergens}</strong>
                        </>
                    )}
                </p>
                {orderLabel ? (
                    <a className="pd-order" href={orderLink} onClick={onOrder}>
                        <span>{orderLabel}</span>
                        <b aria-hidden="true">→</b>
                    </a>
                ) : null}
            </section>

            {showNutrition && (
                <section className="pd-nutri" aria-labelledby="pd-nutri-title">
                    <h2 id="pd-nutri-title">{nutritionTitle}</h2>
                    <p className="pd-nutri__sub">Per serving</p>
                    {rows.map(([label, value, unit, sub]) => (
                        <div
                            key={label + unit}
                            className={"pd-row" + (sub ? " is-sub" : "")}
                        >
                            <span>{label}</span>
                            <span>
                                {fmt(value)} {unit}
                            </span>
                        </div>
                    ))}
                    {nutritionNote ? (
                        <p className="pd-note">{nutritionNote}</p>
                    ) : null}
                </section>
            )}
        </div>
    )
}

const num = (title: string, def: number) => ({
    type: ControlType.Number,
    title,
    defaultValue: def,
    min: 0,
    step: 0.01,
    displayStepper: false,
})

addPropertyControls(ProductDetail, {
    name: {
        type: ControlType.String,
        title: "Name",
        defaultValue: "The Nitebite",
    },
    price: { type: ControlType.String, title: "Price", defaultValue: "$8.90" },
    description: {
        type: ControlType.String,
        title: "Description",
        displayTextArea: true,
        defaultValue:
            "A juicy beef patty with American cheese, seared onions, crunchy pickles and our signature NITEBITE sauce in a toasted sesame bun.",
    },
    image: { type: ControlType.ResponsiveImage, title: "Image" },
    imageAlt: {
        type: ControlType.String,
        title: "Image Alt",
        defaultValue: "",
    },
    badge: { type: ControlType.String, title: "Badge", defaultValue: "" },
    category: {
        type: ControlType.Enum,
        title: "Category",
        options: [
            "Classic Maggi",
            "Cheesy Maggi",
            "Spicy Maggi",
            "Classic Fries",
            "Loaded Fries",
            "Seasoned Fries",
        ],
        defaultValue: "Classic Maggi",
    },
    allergens: {
        type: ControlType.String,
        title: "Allergens",
        defaultValue: "Gluten, Milk, Egg, Soy, Mustard, Sesame seeds",
        description: "Comma separated. Empty = No major allergens",
    },
    showNutrition: {
        type: ControlType.Boolean,
        title: "Nutrition",
        defaultValue: true,
    },
    weight: num("Weight g", 245),
    kcal: num("Kcal", 720),
    kj: num("kJ", 3012),
    protein: num("Protein g", 34),
    carbs: num("Carbs g", 41),
    sugars: num("Sugars g", 7),
    fats: num("Fats g", 47),
    unsatFats: num("Unsat. Fats g", 24),
    satFats: num("Sat. Fats g", 16),
    fiber: num("Fiber g", 2.3),
    salt: num("Salt g", 2.6),
    nutritionTitle: {
        type: ControlType.String,
        title: "Nutrition Title",
        defaultValue: "NUTRITION",
    },
    nutritionNote: {
        type: ControlType.String,
        title: "Nutrition Note",
        defaultValue: "Nutrition values are estimates for demo purposes.",
    },
    showCategories: {
        type: ControlType.Boolean,
        title: "Category Pills",
        defaultValue: true,
    },
    categories: {
        type: ControlType.Array,
        title: "Categories",
        control: {
            type: ControlType.Object,
            controls: {
                label: {
                    type: ControlType.String,
                    title: "Label",
                    defaultValue: "Classic Maggi",
                },
                anchor: {
                    type: ControlType.String,
                    title: "Anchor",
                    defaultValue: "burgers",
                },
            },
        },
        defaultValue: DEFAULT_CATS,
    },
    backLabel: {
        type: ControlType.String,
        title: "Back Label",
        defaultValue: "Back to menu",
    },
    orderLabel: {
        type: ControlType.String,
        title: "Order Label",
        defaultValue: "ORDER NOW",
    },
    orderAction: {
        type: ControlType.Enum,
        title: "Order Opens",
        options: ["sheet", "link"],
        optionTitles: ["Order Sheet", "Link"],
        defaultValue: "sheet",
        displaySegmentedControl: true,
        description:
            "Order Sheet needs an Order Sheet layer on the page; otherwise the link is used.",
    },
    orderLink: {
        type: ControlType.Link,
        title: "Order Link",
        defaultValue: "/menu",
    },
    menuLink: {
        type: ControlType.String,
        title: "Menu Path",
        defaultValue: "/menu",
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#FAF3E6",
    },
    band: {
        type: ControlType.Color,
        title: "Photo Band",
        defaultValue: "#DA0711",
    },
    ink: { type: ControlType.Color, title: "Text", defaultValue: "#000000" },
    accent: {
        type: ControlType.Color,
        title: "Accent",
        defaultValue: "#DA0711",
    },
    card: { type: ControlType.Color, title: "Card", defaultValue: "#EDE6D7" },
} as any)
