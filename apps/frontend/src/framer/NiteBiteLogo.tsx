// Shared Nitebite wordmark, using the generated logo asset.
import * as React from "react"

export function Wordmark({ title = "Nitebite" }: { title?: string }) {
    return <img src="/assets/nitebite-logo-transparent.png" alt={title} style={{ display: "block", width: "100%", height: "auto" }} />
}
