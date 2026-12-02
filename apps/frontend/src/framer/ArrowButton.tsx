import { addPropertyControls, ControlType } from "framer"

/**
 * NiteBite outline arrow button — fills red on hover
 * @framerSupportedLayoutWidth auto
 * @framerSupportedLayoutHeight auto
 */
export default function ArrowButton(props: any) {
    const { label, link, newTab, red, ink, cream, size } = props
    // "small" matches the OUR STORY button in the receipt block (52px tall, 17px text).
    const s =
        size === "small"
            ? { h: 52, fs: 17, pl: 26, pr: 20, ar: 24, gap: 10 }
            : { h: 64, fs: 22, pl: 26, pr: 18, ar: 36, gap: 12 }
    return (
        <a
            className="gab"
            href={link}
            target={newTab ? "_blank" : undefined}
            rel={newTab ? "noopener noreferrer" : undefined}
            style={{
                ["--r" as any]: red,
                ["--i" as any]: ink,
                ["--c" as any]: cream,
                height: s.h,
                padding: `0 ${s.pr}px 0 ${s.pl}px`,
                fontSize: s.fs,
                gap: s.gap,
                fontWeight: size === "small" ? 600 : 500,
            }}
        >
            <style>{`
@import url('https://fonts.googleapis.com/css2?family=Oswald:wght@500;600&display=swap');
.gab{display:inline-flex;align-items:center;box-sizing:border-box;border:2px solid var(--r);border-radius:999px;color:var(--i);background:transparent;font-family:'Oswald',sans-serif;line-height:1;text-decoration:none;white-space:nowrap;cursor:pointer;transition:background .18s ease-out,color .18s ease-out,transform .1s ease-out}
.gab svg{color:var(--r);transition:transform .18s ease-out,color .18s ease-out}
.gab:hover{background:var(--r);color:var(--c)}
.gab:hover svg{color:var(--c);transform:translateX(4px)}
.gab:active{transform:scale(.97)}
.gab:focus-visible{outline:2px solid var(--i);outline-offset:3px}
`}</style>
            <span>{label}</span>
            <svg
                width={s.ar}
                height={s.ar}
                viewBox="0 0 38 38"
                fill="none"
                aria-hidden="true"
            >
                <path
                    d="M19.55 10.31l-.75.75a1.27 1.27 0 0 0 0 1.81l4.84 4.87H8.26C7.56 17.74 7 18.240 7 18.94V20c0 .7.56 1.33 1.26 1.33H23.7l-4.9 4.86a1.24 1.24 0 0 0 0 1.75l.75.75c.49.49 1.290.49 1.78 0l8.3-8.3c.24-.24.37-.56.37-.9 0-.34-.13-.65-.37-.89l-8.3-8.3a1.26 1.26 0 0 0-1.78 0z"
                    fill="currentColor"
                />
            </svg>
        </a>
    )
}

ArrowButton.defaultProps = {
    label: "VIEW FULL MENU",
    link: "/menu",
    newTab: false,
    red: "#DA0711",
    ink: "#000000",
    cream: "#FAF3E6",
    size: "large",
}

addPropertyControls(ArrowButton, {
    label: { type: ControlType.String },
    link: { type: ControlType.Link },
    newTab: { type: ControlType.Boolean },
    size: {
        type: ControlType.Enum,
        options: ["large", "small"],
        displaySegmentedControl: true,
    },
    red: { type: ControlType.Color },
    ink: { type: ControlType.Color },
    cream: { type: ControlType.Color },
})
