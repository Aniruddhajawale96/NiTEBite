// Google Map embed by address (no API key needed). Optional warm grayscale tint to match the brand.
import * as React from "react"
import { addPropertyControls, ControlType, useIsStaticRenderer } from "framer"

type Props = {
    address: string
    zoom: number
    radius: number
    tint: boolean
    background: string
    style?: React.CSSProperties
}

/**
 * Google Map
 * @framerIntrinsicWidth 1200
 * @framerIntrinsicHeight 460
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function GoogleMap(props: Props) {
    const {
        address = "123 Flavor Street, Brooklyn, NY 11211",
        zoom = 15,
        radius = 16,
        tint = true,
        background = "#EDE6D7",
        style,
    } = props
    const isStatic = useIsStaticRenderer()
    const src = `https://maps.google.com/maps?q=${encodeURIComponent(address)}&z=${zoom}&output=embed`

    return (
        <div
            style={{
                ...style,
                position: "relative",
                width: "100%",
                height: "100%",
                minHeight: 280,
                borderRadius: radius,
                overflow: "hidden",
                background,
            }}
        >
            {isStatic ? (
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontFamily: "Oswald, sans-serif",
                        fontWeight: 600,
                        fontSize: 16,
                        opacity: 0.6,
                    }}
                >
                    MAP · {address}
                </div>
            ) : (
                <iframe
                    title={`Map: ${address}`}
                    src={src}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    style={{
                        position: "absolute",
                        inset: 0,
                        width: "100%",
                        height: "100%",
                        border: 0,
                        filter: tint
                            ? "grayscale(1) sepia(0.25) contrast(1.05)"
                            : "none",
                    }}
                />
            )}
        </div>
    )
}

addPropertyControls(GoogleMap, {
    address: {
        type: ControlType.String,
        title: "Address",
        defaultValue: "123 Flavor Street, Brooklyn, NY 11211",
    },
    zoom: {
        type: ControlType.Number,
        title: "Zoom",
        defaultValue: 15,
        min: 3,
        max: 20,
        step: 1,
    },
    radius: {
        type: ControlType.Number,
        title: "Radius",
        defaultValue: 16,
        min: 0,
        max: 64,
        unit: "px",
    },
    tint: {
        type: ControlType.Boolean,
        title: "Brand Tint",
        defaultValue: true,
    },
    background: {
        type: ControlType.Color,
        title: "Background",
        defaultValue: "#EDE6D7",
    },
})
