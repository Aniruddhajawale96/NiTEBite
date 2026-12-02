# Typography Systems

Reusable, opt-in CSS typography for the React frontend, transcribed from the supplied Framer screenshots. The folder groups mirror the screenshots, with the brand folder renamed to NiteBite.

## React setup

Import once in your application entry point, such as `src/main.tsx`:

```tsx
import './styles/Typography Systems.css'
```

Use the classes on React elements:

```tsx
<h1 className="nb-menu-display">Our menu</h1>
<p className="nb-menu-price">₹199</p>
<h2 className="nb-section-heading">Our favourites</h2>
<p className="nb-story-body">Made to be shared.</p>
```

## Groups and classes

- **Menu:** `nb-menu-display`, `nb-menu-price`, `nb-menu-pill`
- **Story:** `nb-story-hero`, `nb-story-kicker`, `nb-story-body`
- **NiteBite / Typography:** `nb-section-heading`, `nb-banner-label`, `nb-button-dark`, `nb-section-label`, `nb-card-title`, `nb-card-price`, `nb-hero`, `nb-hero-body`, `nb-section-display`, `nb-body-left`, `nb-body-strong-left`

Values reflect the base settings shown, not invented responsive breakpoints. For the few line heights cropped out of the settings panel, the values displayed in the style list were used. The design-system reference supplies ink `#000000`, white `#ffffff`, red `#da0711`, muted `#666666`, and mustard `#ffca3a`. The explicitly displayed Menu and Story hex values are preserved separately.

Bowlby One SC and Oswald are loaded from Google Fonts; internet access is required unless you self-host the fonts. Framer labels Oswald as deprecated, so the current Google Fonts Oswald family is used. These are standalone styles: existing components with their own inline styles or component-specific CSS are not automatically restyled. Apply these classes or integrate the values into those components as needed.
