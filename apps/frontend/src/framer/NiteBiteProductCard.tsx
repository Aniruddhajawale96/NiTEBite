import * as React from "react"
import { addPropertyControls, ControlType } from "framer"

type ImageValue = { src?: string; srcSet?: string; alt?: string }
type Props = {
    name: string
    price: string
    image?: ImageValue
    badge: string
    background: string
    ink: string
    red: string
    style?: React.CSSProperties
}

/**
 * NiteBite product card
 * @framerIntrinsicWidth 300
 * @framerIntrinsicHeight 380
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight any
 */
export default function NiteBiteProductCard(props: Props) {
    const {
        name = "THE GRIBBBBLE",
        price = "$8.50",
        image,
        badge = "",
        background = "#EDE6D7",
        ink = "#000000",
        red = "#DA0711",
        style,
    } = props
    const hasImage = Boolean(image?.src)
    return (
        <article
            className="nitebite-card"
            style={{ ...style, background, color: ink }}
        >
            <style>{`
        .nitebite-card { position:relative; width:100%; height:100%; min-height:320px; border-radius:14px; overflow:hidden; box-sizing:border-box; display:flex; flex-direction:column; }
        .nitebite-card__visual { flex:1 1 auto; min-height:210px; display:flex; align-items:center; justify-content:center; padding:22px; }
        .nitebite-card__visual img { width:100%; height:100%; object-fit:contain; }
        .nitebite-card__placeholder { width:72%; aspect-ratio:1.3; border-radius:50%; background:rgba(255,255,255,.38); display:flex; align-items:center; justify-content:center; font-family:"Oswald",sans-serif; font-size:13px; opacity:.65; }
        .nitebite-card__copy { padding:0 18px 20px; text-align:center; }
        .nitebite-card__name { margin:0; font-family:"Oswald",sans-serif; font-size:16px; line-height:1.15; font-weight:700; text-transform:uppercase; }
        .nitebite-card__price { margin:8px 0 0; font-family:"Oswald",sans-serif; font-size:14px; line-height:1; font-weight:700; color:var(--red); }
        .nitebite-card__badge { position:absolute; top:14px; left:14px; min-width:42px; height:42px; padding:0 10px; border-radius:999px; display:flex; align-items:center; justify-content:center; background:var(--red); color:#fff; font-family:"Oswald",sans-serif; font-weight:700; font-size:14px; }
      `}</style>
            {badge && (
                <div
                    className="nitebite-card__badge"
                    style={{ "--red": red } as React.CSSProperties}
                >
                    {badge}
                </div>
            )}
            <div className="nitebite-card__visual">
                {hasImage ? (
                    <img
                        src={image?.src}
                        srcSet={image?.srcSet}
                        alt={image?.alt || name}
                    />
                ) : (
                    <div className="nitebite-card__placeholder">ADD IMAGE</div>
                )}
            </div>
            <div className="nitebite-card__copy">
                <h3 className="nitebite-card__name">{name}</h3>
                <p
                    className="nitebite-card__price"
                    style={{ "--red": red } as React.CSSProperties}
                >
                    {price}
                </p>
            </div>
        </article>
    )
}

addPropertyControls(NiteBiteProductCard, {
    name: { type: ControlType.String, defaultValue: "THE GRIBBBBLE" },
    price: { type: ControlType.String, defaultValue: "$8.50" },
    image: { type: ControlType.ResponsiveImage },
    badge: { type: ControlType.String, defaultValue: "" },
    background: { type: ControlType.Color, defaultValue: "#EDE6D7" },
    ink: { type: ControlType.Color, defaultValue: "#000000" },
    red: { type: ControlType.Color, defaultValue: "#DA0711" },
})
