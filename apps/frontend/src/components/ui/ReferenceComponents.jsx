import React, { useState } from 'react'
import './reference-components.css'

/** Reusable text link styles from the reference component set. */
export function NavigationLink({ href, children, variant = 'header', className = '' }) {
  return <a className={`nb-nav-link nb-nav-link--${variant} ${className}`} href={href}>{children}</a>
}

/** A link when href is supplied; otherwise a real button. */
export function ActionButton({ children, href, onClick, variant = 'red', arrow = true, className = '', ...rest }) {
  const Tag = href ? 'a' : 'button'
  return <Tag {...(href ? { href } : { type: 'button' })} {...rest} onClick={onClick} className={`nb-action nb-action--${variant} ${className}`}>
    <span>{children}</span>{arrow && <span className="nb-action__arrow" aria-hidden="true">→</span>}
  </Tag>
}

export function RoundArrowButton({ href, onClick, label = 'Continue', className = '' }) {
  const Tag = href ? 'a' : 'button'
  return <Tag {...(href ? { href } : { type: 'button' })} onClick={onClick} aria-label={label} className={`nb-round-arrow ${className}`}><span aria-hidden="true">→</span></Tag>
}

const STICKERS = {
  numberOne: { src: '/assets/sticker-number-one-transparent.png', alt: 'Number one' },
  new: { src: '/assets/sticker-new-transparent.png', alt: 'New' },
  hot: { src: '/assets/sticker-hot.png', alt: 'Hot' },
}
export function Sticker({ kind = 'new', className = '', alt, ...props }) {
  const sticker = STICKERS[kind] || STICKERS.new
  return <img className={`nb-sticker ${className}`} src={sticker.src} alt={alt ?? sticker.alt} draggable="false" {...props} />
}

/** Image card can be linked or displayed as a non-interactive preview. */
export function ProductCard({ name, price, image, imageAlt, badge, href, className = '' }) {
  const Tag = href ? 'a' : 'article'
  return <Tag {...(href ? { href } : {})} className={`nb-product-card ${className}`}>
    {badge && <span className="nb-product-card__badge">{badge}</span>}
    <div className="nb-product-card__visual">{image ? <img src={image} alt={imageAlt ?? name} loading="lazy" /> : <div className="nb-product-card__placeholder">ADD IMAGE</div>}</div>
    <div className="nb-product-card__copy"><h3>{name}</h3>{price && <p>{price}</p>}</div>
  </Tag>
}

/** Click or use the dot controls to shuffle a stack of up to three photos. */
export function PhotoStack({ photos = [], hint = 'click for more ↻', className = '' }) {
  const pics = photos.slice(0, 3)
  const [active, setActive] = useState(0)
  if (!pics.length) return null
  const index = active % pics.length
  return <div className={`nb-photo-stack-wrap ${className}`}>
    <button className="nb-photo-stack" type="button" aria-label="Show next photo" onClick={() => setActive((index + 1) % pics.length)}>
      {pics.map((photo, i) => {
        const position = (i - index + pics.length) % pics.length
        return <figure className="nb-polaroid" data-position={position} key={photo.src}>
          <img src={photo.src} alt={photo.alt || ''} loading="lazy" />
          {photo.caption && <figcaption>{photo.caption}</figcaption>}
        </figure>
      })}
      <span className="nb-photo-tape nb-photo-tape--left" aria-hidden="true" />
      <span className="nb-photo-tape nb-photo-tape--right" aria-hidden="true" />
    </button>
    {pics.length > 1 && <div className="nb-photo-controls">
      <button className="nb-photo-hint" type="button" onClick={() => setActive((index + 1) % pics.length)}>{hint}</button>
      <div className="nb-photo-dots" aria-label="Choose a photo">{pics.map((photo, i) => <button key={photo.src} type="button" onClick={() => setActive(i)} className={i === index ? 'is-active' : ''} aria-label={`Show photo ${i + 1}`} aria-pressed={i === index} />)}</div>
    </div>}
  </div>
}

/** Reusable rounded image banner from the reference. */
export function PhotoTile({ image, alt = '', label, href, className = '' }) {
  const Tag = href ? 'a' : 'div'
  return <Tag {...(href ? { href } : {})} className={`nb-photo-tile ${className}`}>
    <img src={image} alt={alt} loading="lazy" />{label && <span>{label}</span>}
  </Tag>
}
