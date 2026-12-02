// NITEBITE page banner: rounded photo strip with a centered label (e.g. "OUR STORY").
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Img = { src?: string; srcSet?: string; alt?: string }

type Props = {
    image?: Img
    label: string
    bannerHeight: number
    focusY: number
    sidePadding: number
    overlay: number
    textColor: string
    style?: React.CSSProperties
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=League+Gothic&display=swap');
.sb { width:100%; box-sizing:border-box; container-type:inline-size; }
.sb__box { position:relative; height:var(--h); border-radius:16px; overflow:hidden; }
.sb__box img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:50% var(--fy); transform:scale(1.04); animation:sb-in 1.2s cubic-bezier(.22,1,.36,1) both; }
.sb__box::after { content:""; position:absolute; inset:0; background:rgba(0,0,0,var(--ov)); }
.sb__label { position:absolute; inset:0; z-index:1; display:flex; align-items:center; justify-content:center; margin:0; font-family:"League Gothic",sans-serif; font-weight:400; font-size:clamp(40px,6cqw,96px); line-height:1; text-transform:uppercase; color:var(--tc); text-align:center; padding:0 20px; }
@keyframes sb-in { from { transform:scale(1.12) } to { transform:scale(1.04) } }
@media (prefers-reduced-motion: reduce) { .sb__box img { animation:none; } }
@container (max-width: 600px) { .sb__box { height:calc(var(--h) * .8); border-radius:12px; } }
`

/**
 * NITEBITE Story Banner
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 260
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function StoryBanner(props: Props) {
    const {
        image,
        label = "OUR STORY",
        bannerHeight = 260,
        focusY = 35,
        sidePadding = 16,
        overlay = 0.25,
        textColor = "#FAF3E6",
        style,
    } = props
    const src =
        image?.src ||
        "https://framerusercontent.com/assets/BgnBYjeAidFBsGL9vqVm3qhw.png"
    return (
        <div
            className="sb"
            style={
                {
                    ...style,
                    padding: `0 ${sidePadding}px`,
                    "--h": `${bannerHeight}px`,
                    "--fy": `${focusY}%`,
                    "--ov": String(overlay),
                    "--tc": textColor,
                } as React.CSSProperties
            }
        >
            <style>{CSS}</style>
            <div className="sb__box">
                <img src={src} srcSet={image?.srcSet} alt={image?.alt || ""} />
                {label ? <h1 className="sb__label">{label}</h1> : null}
            </div>
        </div>
    )
}

addPropertyControls(StoryBanner, {
    image: { type: ControlType.ResponsiveImage, title: "Image" },
    label: {
        type: ControlType.String,
        title: "Label",
        defaultValue: "OUR STORY",
    },
    bannerHeight: {
        type: ControlType.Number,
        title: "Banner Height",
        defaultValue: 260,
        min: 120,
        max: 700,
        unit: "px",
    },
    focusY: {
        type: ControlType.Number,
        title: "Focus Y",
        defaultValue: 35,
        min: 0,
        max: 100,
        unit: "%",
    },
    overlay: {
        type: ControlType.Number,
        title: "Darken",
        defaultValue: 0.25,
        min: 0,
        max: 0.8,
        step: 0.05,
    },
    sidePadding: {
        type: ControlType.Number,
        title: "Side Padding",
        defaultValue: 16,
        min: 0,
        max: 120,
        unit: "px",
    },
    textColor: {
        type: ControlType.Color,
        title: "Text",
        defaultValue: "#FAF3E6",
    },
} as any)
