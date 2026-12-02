// Fluid display text: font-size scales with the CONTAINER width (container queries),
// so it works both on the Framer canvas breakpoints and on the live site.
// Words never break mid-word; long titles wrap between words.
import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Props = {
    text: string
    minSize: number
    maxSize: number
    scale: number
    lineHeight: number
    wrap: boolean
    maxWidth: number
    color: string
    align: "left" | "center" | "right"
    tag: "h1" | "h2" | "p"
    style?: React.CSSProperties
}

/**
 * Fluid Text
 * @framerIntrinsicWidth 600
 * @framerIntrinsicHeight 200
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 */
export default function FluidText(props: Props) {
    const {
        text = "404",
        minSize = 80,
        maxSize = 220,
        scale = 30,
        lineHeight = 0.9,
        wrap = false,
        maxWidth = 0,
        color = "#000000",
        align = "center",
        tag = "p",
        style,
    } = props

    const Tag = tag as any
    const margin =
        align === "center" ? "0 auto" : align === "right" ? "0 0 0 auto" : 0

    return (
        <div
            style={
                {
                    ...style,
                    position: "relative",
                    width: "100%",
                    containerType: "inline-size",
                } as React.CSSProperties
            }
        >
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=swap');`}</style>
            <Tag
                style={
                    {
                        margin,
                        maxWidth: maxWidth > 0 ? maxWidth : undefined,
                        fontFamily: '"Bowlby One SC", sans-serif',
                        fontWeight: 400,
                        fontSize: `clamp(${minSize}px, ${scale}cqw, ${maxSize}px)`,
                        lineHeight,
                        letterSpacing: "-0.04em",
                        textAlign: align,
                        color,
                        whiteSpace: wrap ? "normal" : "nowrap",
                        wordBreak: "keep-all",
                        overflowWrap: "normal",
                        hyphens: "none",
                        textWrap: "balance",
                    } as React.CSSProperties
                }
            >
                {text}
            </Tag>
        </div>
    )
}

addPropertyControls(FluidText, {
    text: {
        type: ControlType.String,
        title: "Text",
        defaultValue: "404",
        displayTextArea: true,
    },
    tag: {
        type: ControlType.Enum,
        title: "Tag",
        options: ["h1", "h2", "p"],
        defaultValue: "p",
        displaySegmentedControl: true,
    },
    minSize: {
        type: ControlType.Number,
        title: "Min Size",
        defaultValue: 80,
        min: 16,
        max: 400,
        unit: "px",
    },
    maxSize: {
        type: ControlType.Number,
        title: "Max Size",
        defaultValue: 220,
        min: 16,
        max: 600,
        unit: "px",
    },
    scale: {
        type: ControlType.Number,
        title: "Scale (% width)",
        defaultValue: 30,
        min: 1,
        max: 80,
        step: 0.5,
    },
    lineHeight: {
        type: ControlType.Number,
        title: "Line Height",
        defaultValue: 0.9,
        min: 0.7,
        max: 1.6,
        step: 0.01,
    },
    wrap: {
        type: ControlType.Boolean,
        title: "Wrap Lines",
        defaultValue: false,
    },
    maxWidth: {
        type: ControlType.Number,
        title: "Max Width",
        defaultValue: 0,
        min: 0,
        max: 2000,
        unit: "px",
    },
    color: { type: ControlType.Color, title: "Color", defaultValue: "#000000" },
    align: {
        type: ControlType.Enum,
        title: "Align",
        options: ["left", "center", "right"],
        defaultValue: "center",
        displaySegmentedControl: true,
    },
})
