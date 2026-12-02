import type { ComponentType } from "react"

const EASE = [0.22, 1, 0.36, 1]

// Product card: hover lift, press scale
export function withCardHover(Component): ComponentType {
    return (props) => (
        <Component
            {...props}
            style={{ ...props.style, cursor: "pointer" }}
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
        />
    )
}

// Card / banner image: slight zoom on parent hover (apply to image layer)
export function withImageZoom(Component): ComponentType {
    return (props) => (
        <Component
            {...props}
            whileHover={{ scale: 1.03 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
        />
    )
}

// Section appear once on scroll
export function withAppear(Component): ComponentType {
    return (props) => (
        <Component
            {...props}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: EASE }}
        />
    )
}

// Grid with stagger: apply to the list, children fade in 70ms apart
export function withStagger(Component): ComponentType {
    return (props) => (
        <Component
            {...props}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.15 }}
            variants={{
                hidden: {},
                show: { transition: { staggerChildren: 0.07 } },
            }}
        />
    )
}
