# Nitebite frontend

React + Vite implementation of the Nitebite design. Run locally with:

```bash
npm ci
npm run dev      # dev server at http://localhost:5173
npm run build    # production build → dist/
```

Requires Node 20.19+ or 22.12+. Configure your host to serve `index.html` as a
fallback for all client-side routes.

---

## Project structure

```
nitebite-site/
├── public/
│   └── assets/
│       ├── nitebite-logo.png              Nitebite logo (white bg)
│       ├── nitebite-logo-transparent.png  Nitebite logo (transparent)
│       ├── hero-burger.png                Hero food image
│       ├── sticker-hot.png                HOT sticker
│       ├── sticker-new.png                NEW sticker
│       ├── sticker-new-transparent.png
│       ├── sticker-number-one.png         #1 sticker
│       ├── sticker-number-one-transparent.png
│       └── reference/                     Reference food photos (layout only — confirm rights before publishing)
│
├── src/
│   ├── main.jsx                           App entry point, router, shared Header/Footer
│   │
│   ├── pages/                             One file per route
│   │   └── Home.jsx                       / — implemented
│   │
│   ├── components/
│   │   └── ui/                            Live reusable React components
│   │       ├── ReferenceComponents.jsx    ActionButton, ProductCard, PhotoStack, Sticker, etc.
│   │       └── reference-components.css
│   │
│   ├── framer/                            Framer-originated TSX source files (reference only)
│   │   ├── HeroSmash.tsx                  Hero section reference
│   │   ├── NiteBiteHeader.tsx             Header reference
│   │   ├── NiteBiteFooter.tsx             Footer reference
│   │   ├── ReceiptStory.tsx               "Made to be shared" section reference
│   │   ├── ManifestoStickers.tsx          Manifesto / quote section reference
│   │   ├── MenuFilters.tsx                Menu filter pills reference
│   │   ├── NiteBiteProductCard.tsx        Product card reference
│   │   ├── NiteBiteFAQ.tsx                FAQ accordion reference
│   │   ├── CTABanner.tsx                  CTA banner reference
│   │   ├── StoryBanner.tsx                Photo banner reference
│   │   ├── StoryChapters.tsx              Story chapters reference
│   │   ├── EventEnquiry.tsx               Events enquiry form reference
│   │   ├── ProductDetail.tsx              Product detail page reference
│   │   ├── OrderSheet.tsx                 Order sheet reference
│   │   ├── GoogleMap.tsx                  Map embed reference
│   │   └── ...                            (ArrowButton, FluidText, NiteBiteMotion, etc.)
│   │   NOTE: These import from "framer" which is not installed. Adapt to plain
│   │   React before using — do not import them into the running app as-is.
│   │
│   └── styles/
│       ├── site.css                       Global reset, header, footer, design-system page
│       ├── home.css                       Home page styles
│       └── typography/                    Type scale — import via index.css
│           ├── index.css                  Entry point (imported in main.jsx)
│           ├── menu.css                   nb-menu-display, nb-menu-price, nb-menu-pill
│           ├── story.css                  nb-story-hero, nb-story-kicker, nb-story-body
│           ├── nitebite.css               nb-hero, nb-section-display, nb-card-title, etc.
│           └── README.md                  Full class reference
│
├── index.html
├── vite.config.js
├── package.json
├── AGENTS.md                              Project constraints and handoff notes
└── ANTIGRAVITY_PROMPT.md                  Original setup prompt
```

---

## Routes

| Route           | Status      |
|-----------------|-------------|
| `/`             | ✅ Built    |
| `/design-system`| ✅ Built    |
| `/our-story`    | ⏳ Pending  |
| `/faq`          | ⏳ Pending  |
| `/instructions` | ⏳ Pending  |
| `/menu`         | ⏳ Pending  |
| `/contact`      | ⏳ Pending  |
| `/events`       | ⏳ Pending  |
| `/404`          | ⏳ Pending  |
| `/terms`        | ⏳ Pending  |
| `/privacy`      | ⏳ Pending  |
| `/menu/:slug`   | ⏳ Pending  |

---

## Design tokens

| Token     | Value     | Use                              |
|-----------|-----------|----------------------------------|
| Cream     | `#FAF3E6` | Page and section background      |
| Canvas    | `#F7F2E6` | Alternate background             |
| Card      | `#EDE6D7` | Product and info cards           |
| Red       | `#DA0711` | Brand — buttons, prices, logo    |
| Ink       | `#000000` | Headlines and primary text       |
| Muted     | `#666666` | Supporting body copy             |
| Mustard   | `#FFCA3A` | Kickers above headlines only     |
| White     | `#FFFFFF` | Text on red and on photos        |

Fonts: **Bowlby One SC** (display) and **Oswald** (body) via Google Fonts.
**Permanent Marker** used for photo captions. All require network unless self-hosted.

---

## Notes

- Product prices shown in the UI are illustrative only — not confirmed Nitebite pricing.
- Reference photos in `public/assets/reference/` require permission confirmation before publishing.
- Address, contacts, social links and business hours in placeholder copy need real details before launch.
- Newsletter signup is UI-only — no backend is wired.
- See `AGENTS.md` for full constraints and continuation notes.
