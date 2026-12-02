# Nitebite project handoff

Read this file and `README.md` before making changes. `ANTIGRAVITY_PROMPT.md` contains the recommended initial setup request.

## Goal and guardrails

Build a React website for **Nitebite**, using the supplied template as a visual reference. The user wants the original template's overall style, layouts and colors preserved, but its logo and stickers replaced by the generated Nitebite assets. Do not introduce the previous template brand into site content, code names or public-facing URLs. Preserve the supplied component/typography folder structure where practical. Keep the design system working as subsequent pages are built.

This is an approximate recreation, not a native Framer export. Do not claim that the Framer editor was exported or that all pages are complete.

## What works today

- React 18 + Vite 7 project. Use Node 20.19+ or 22.12+. Run `npm ci`, `npm run dev`, and `npm run build` from this directory. The Vite port can be changed automatically if busy.
- `/design-system` is implemented, and `/` currently displays the same design-system page for convenience. It includes colors, typography, live component examples, a working FAQ accordion, header and footer, and mobile navigation.
- Most other routes (`/menu`, `/our-story`, `/events`, `/contact`, `/terms`, `/privacy`, `/faq`, `/instructions`, `/404` and product routes) display a placeholder, not the intended page. Reference screenshots exist; the placeholder's presence is not evidence of completion.
- Responsive tests have been run at 1440, 768 and 390 pixels, including the mobile menu, accordion and photo-stack controls. The production build passed on Node 20.20.2; rerun checks after changes.
- `src/components/ui/ReferenceComponents.jsx` implements working React `ActionButton`, `RoundArrowButton`, `NavigationLink`, `Sticker`, `ProductCard`, `PhotoStack`, and `PhotoTile`. Their CSS is alongside them. Examples are in `src/main.jsx`.
- `src/styles/Typography Systems.css` imports the grouped Menu, Story, and NiteBite/Typography styles under `src/styles/Typography Systems/`; see that folder's README. Typography uses Bowlby One SC and Oswald via Google Fonts, plus Permanent Marker for the photo stack. Fonts need network access unless self-hosted.
- `public/assets/` contains the generated Nitebite logo, hero burger, and HOT, NEW and #1 stickers, including transparent derivatives used in the app. Reference food/lifestyle images are in `public/assets/reference/`.
- The TSX files in `src/components/` are supplied Framer-oriented source/reference files; they are not imported into the running app and some rely on Framer APIs. Do not assume they run in Vite as-is. Adapt them to regular React or explicitly resolve dependencies only when needed; avoid breaking the existing app.

## References

- `references/published-site/` contains 36 full-page desktop captures of the published reference: 11 page routes and 25 menu items, plus README and manifest indexes. Captures are visual references, not an exact editable project export. The 404 reference intentionally returned HTTP 404. Some source menu URLs have unrelated or old-template slugs; use them to locate reference images only, not as automatically approved Nitebite routes.
- `references/supplied/` contains the user's supplied screenshots: images 6–8 show structure, 29–45 typography, 46–50 design-system/page references, 51 page list, and 52–53 component references. Use these with the code as context.
- The published reference is https://modest-vision-501425.framer.app . The Framer editor itself required login. The reference captures may contain old branding, placeholder address/contact details, and overlays; do not reproduce these blindly.

## Design tokens

Cream `#FAF3E6`, canvas `#F7F2E6`, card `#EDE6D7`, red `#DA0711`, ink `#000000`, muted `#666666`, mustard `#FFCA3A`, white `#FFFFFF`. Typography uses the existing CSS classes; retain their intended hierarchy.

## Important limitations

The product-card prices in the design-system examples are illustrative, not verified. The published reference's address, business hours, contacts, links, delivery options, legal copy and prices are not confirmed for Nitebite. Do not pass them off as facts or wire up fake forms, ordering, payments or map integrations; ask for real details or clearly label placeholders. Source-site photographs require permission to reuse before publishing. Nothing here has been published.

For a real deployment, use a host configured to serve `index.html` for client-side routes. The current Vite config allows all development/preview hostnames for a sandbox preview; narrow the host allowance and network exposure as appropriate outside that environment.

## Recommended continuation

First install, run and inspect the project and report what works. Then, with the user's approval or further instruction, implement the requested pages separately using the captured references, starting from the existing design system; use reusable components and generated assets, make layouts responsive and keyboard-accessible, and validate routes, interactions, build, and branding. Replace the temporary `/` design-system alias only when the actual home page is intentionally implemented.
