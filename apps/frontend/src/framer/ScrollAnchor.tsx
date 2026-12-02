import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type Props = {
    anchorId: string
    offset: number
    style?: React.CSSProperties
}

/**
 * Invisible scroll target for menu sections
 * @framerIntrinsicWidth 1
 * @framerIntrinsicHeight 1
 * @framerSupportedLayoutWidth fixed
 * @framerSupportedLayoutHeight fixed
 */
export default function ScrollAnchor(props: Props) {
    const { anchorId = "section", offset = 112, style } = props
    return (
        <div
            id={anchorId}
            aria-hidden="true"
            style={{
                ...style,
                width: 1,
                height: 1,
                pointerEvents: "none",
                opacity: 0,
                scrollMarginTop: offset,
            }}
        />
    )
}

addPropertyControls(ScrollAnchor, {
    anchorId: {
        type: ControlType.String,
        title: "Anchor ID",
        defaultValue: "section",
    },
    offset: {
        type: ControlType.Number,
        title: "Header Offset",
        defaultValue: 112,
        min: 0,
        max: 240,
        step: 1,
        unit: "px",
    },
})
