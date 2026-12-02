import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type BaseProps = { style?: React.CSSProperties }

type SectionProps = BaseProps & {
    children?: React.ReactNode
    maxWidth: number
    background: string
    paddingTop: number
    paddingBottom: number
}

/**
 * Responsive full-width section container
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 320
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function ResponsiveSection(props: SectionProps) {
    const {
        children,
        maxWidth = 1440,
        background = "#FAF3E6",
        paddingTop = 48,
        paddingBottom = 48,
        style,
    } = props
    return (
        <section
            className="gr-section"
            style={{ ...style, background, paddingTop, paddingBottom }}
        >
            <style>{`
        .gr-section { width:100%; height:100%; box-sizing:border-box; padding-left:32px; padding-right:32px; }
        .gr-section__inner { width:100%; max-width:var(--max); height:100%; margin:0 auto; }
        @media(max-width:900px){.gr-section{padding-left:24px;padding-right:24px}}
        @media(max-width:560px){.gr-section{padding-left:16px;padding-right:16px}}
      `}</style>
            <div
                className="gr-section__inner"
                style={{ "--max": maxWidth + "px" } as React.CSSProperties}
            >
                {children}
            </div>
        </section>
    )
}

type GridProps = BaseProps & {
    children?: React.ReactNode
    minCardWidth: number
    gap: number
    columns: number
}

/**
 * Responsive auto-fit product grid
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 400
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export function ProductGrid(props: GridProps) {
    const { children, minCardWidth = 260, gap = 16, columns = 4, style } = props
    return (
        <div
            className="gr-product-grid"
            style={
                {
                    ...style,
                    "--min": minCardWidth + "px",
                    "--gap": gap + "px",
                    "--cols": columns,
                } as React.CSSProperties
            }
        >
            <style>{`
        .gr-product-grid { width:100%; height:100%; display:grid; grid-template-columns:repeat(var(--cols),minmax(0,1fr)); gap:var(--gap); align-content:start; box-sizing:border-box; }
        .gr-product-grid > * { min-width:0; }
        @media(max-width:1100px){.gr-product-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
        @media(max-width:600px){.gr-product-grid{grid-template-columns:1fr}}
      `}</style>
            {children}
        </div>
    )
}

type HeadingProps = BaseProps & {
    number: string
    title: string
    actionLabel: string
    actionHref: string
    showAction: boolean
    ink: string
    red: string
}

/**
 * NiteBite section heading
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 54
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export function SectionHeading(props: HeadingProps) {
    const {
        number = "01",
        title = "OUR BESTSELLERS",
        actionLabel = "VIEW FULL MENU",
        actionHref = "/menu",
        showAction = true,
        ink = "#000000",
        red = "#DA0711",
        style,
    } = props
    return (
        <div className="gr-heading" style={{ ...style, color: ink }}>
            <style>{`
        .gr-heading { width:100%; display:grid; grid-template-columns:auto 1fr auto; gap:24px; align-items:center; box-sizing:border-box; }
        .gr-heading__number,.gr-heading__action { font-family:"Oswald",sans-serif; font-weight:600; font-size:15px; line-height:1; }
        .gr-heading h2 { margin:0; font-family:"Bowlby One SC",sans-serif; font-size:30px; line-height:1; font-weight:400; }
        .gr-heading__action { color:var(--red); text-decoration:none; }
        @media(max-width:600px){.gr-heading{grid-template-columns:auto 1fr;gap:14px}.gr-heading h2{font-size:24px}.gr-heading__action{grid-column:2}}
      `}</style>
            <span className="gr-heading__number">{number}</span>
            <h2>{title}</h2>
            {showAction && (
                <a
                    className="gr-heading__action"
                    href={actionHref}
                    style={{ "--red": red } as React.CSSProperties}
                >
                    {actionLabel} →
                </a>
            )}
        </div>
    )
}

type ButtonProps = BaseProps & {
    label: string
    href: string
    variant: "red" | "outline" | "dark"
    showArrow: boolean
    fullWidth: boolean
    red: string
    cream: string
    ink: string
}

/**
 * NiteBite brand button
 * @framerIntrinsicWidth 180
 * @framerIntrinsicHeight 52
 * @framerSupportedLayoutWidth any-prefer-fixed
 * @framerSupportedLayoutHeight fixed
 */
export function BrandButton(props: ButtonProps) {
    const {
        label = "ORDER NOW",
        href = "#",
        variant = "red",
        showArrow = true,
        fullWidth = false,
        red = "#DA0711",
        cream = "#FAF3E6",
        ink = "#000000",
        style,
    } = props
    const colors =
        variant === "red"
            ? { background: red, color: cream, borderColor: red }
            : variant === "dark"
              ? { background: ink, color: cream, borderColor: ink }
              : { background: "transparent", color: ink, borderColor: ink }
    return (
        <a
            className="gr-button"
            href={href}
            style={{
                ...style,
                ...colors,
                width: fullWidth ? "100%" : undefined,
            }}
        >
            <style>{`
      .gr-button { height:100%; min-height:44px; padding:0 22px; border:1px solid; border-radius:999px; box-sizing:border-box; display:inline-flex; align-items:center; justify-content:center; gap:14px; font-family:"Oswald",sans-serif; font-size:16px; font-weight:600; line-height:1; text-decoration:none; white-space:nowrap; transition:transform .18s ease,opacity .18s ease; }
      .gr-button:hover { transform:translateY(-2px); }
      .gr-button:active { transform:translateY(0); opacity:.82; }
    `}</style>
            <span>{label}</span>
            {showArrow && <b aria-hidden="true">→</b>}
        </a>
    )
}

type PlaceholderProps = BaseProps & {
    label: string
    aspect: "square" | "landscape" | "portrait" | "hero"
    background: string
    ink: string
    radius: number
}

/**
 * Image placeholder
 * @framerIntrinsicWidth 420
 * @framerIntrinsicHeight 320
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export function ImagePlaceholder(props: PlaceholderProps) {
    const {
        label = "ADD IMAGE",
        aspect = "landscape",
        background = "#EDE6D7",
        ink = "#000000",
        radius = 16,
        style,
    } = props
    const ratios = {
        square: "1 / 1",
        landscape: "4 / 3",
        portrait: "3 / 4",
        hero: "16 / 6",
    }
    return (
        <div
            className="gr-placeholder"
            style={{
                ...style,
                background,
                color: ink,
                borderRadius: radius,
                aspectRatio: ratios[aspect],
            }}
        >
            <style>{`
      .gr-placeholder { width:100%; max-height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; gap:10px; box-sizing:border-box; overflow:hidden; font-family:"Oswald",sans-serif; font-weight:600; font-size:14px; letter-spacing:.04em; }
      .gr-placeholder__icon { width:34px; height:26px; border:2px solid currentColor; border-radius:5px; position:relative; opacity:.55; }
      .gr-placeholder__icon:after { content:""; position:absolute; width:9px; height:9px; border-radius:50%; background:currentColor; top:5px; right:5px; }
    `}</style>
            <span className="gr-placeholder__icon" aria-hidden="true" />
            <span>{label}</span>
        </div>
    )
}

addPropertyControls(ResponsiveSection, {
    children: { type: ControlType.Slot, maxCount: 10 },
    maxWidth: {
        type: ControlType.Number,
        defaultValue: 1440,
        min: 600,
        max: 1920,
        step: 10,
        unit: "px",
    },
    background: { type: ControlType.Color, defaultValue: "#FAF3E6" },
    paddingTop: {
        type: ControlType.Number,
        defaultValue: 48,
        min: 0,
        max: 200,
        unit: "px",
    },
    paddingBottom: {
        type: ControlType.Number,
        defaultValue: 48,
        min: 0,
        max: 200,
        unit: "px",
    },
})

addPropertyControls(ProductGrid, {
    children: { type: ControlType.Slot, maxCount: 24 },
    minCardWidth: {
        type: ControlType.Number,
        defaultValue: 260,
        min: 180,
        max: 420,
        unit: "px",
    },
    gap: {
        type: ControlType.Number,
        defaultValue: 16,
        min: 0,
        max: 64,
        unit: "px",
    },
    columns: {
        type: ControlType.Number,
        defaultValue: 4,
        min: 1,
        max: 6,
        step: 1,
        displayStepper: true,
    },
})

addPropertyControls(SectionHeading, {
    number: { type: ControlType.String, defaultValue: "01" },
    title: { type: ControlType.String, defaultValue: "OUR BESTSELLERS" },
    actionLabel: { type: ControlType.String, defaultValue: "VIEW FULL MENU" },
    actionHref: { type: ControlType.Link, defaultValue: "/menu" },
    showAction: { type: ControlType.Boolean, defaultValue: true },
    ink: { type: ControlType.Color, defaultValue: "#000000" },
    red: { type: ControlType.Color, defaultValue: "#DA0711" },
})

addPropertyControls(BrandButton, {
    label: { type: ControlType.String, defaultValue: "ORDER NOW" },
    href: { type: ControlType.Link, defaultValue: "#" },
    variant: {
        type: ControlType.Enum,
        options: ["red", "outline", "dark"],
        optionTitles: ["Red", "Outline", "Dark"],
        defaultValue: "red",
        displaySegmentedControl: true,
    },
    showArrow: { type: ControlType.Boolean, defaultValue: true },
    fullWidth: { type: ControlType.Boolean, defaultValue: false },
    red: { type: ControlType.Color, defaultValue: "#DA0711" },
    cream: { type: ControlType.Color, defaultValue: "#FAF3E6" },
    ink: { type: ControlType.Color, defaultValue: "#000000" },
})

addPropertyControls(ImagePlaceholder, {
    label: { type: ControlType.String, defaultValue: "ADD IMAGE" },
    aspect: {
        type: ControlType.Enum,
        options: ["square", "landscape", "portrait", "hero"],
        optionTitles: ["Square", "Landscape", "Portrait", "Hero"],
        defaultValue: "landscape",
    },
    background: { type: ControlType.Color, defaultValue: "#EDE6D7" },
    ink: { type: ControlType.Color, defaultValue: "#000000" },
    radius: {
        type: ControlType.Number,
        defaultValue: 16,
        min: 0,
        max: 80,
        unit: "px",
    },
})
