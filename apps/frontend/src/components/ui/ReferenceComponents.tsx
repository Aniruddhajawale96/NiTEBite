import React, { useState } from 'react'

type NavVariant = 'header' | 'footer' | 'uppercase'

const NAV_VARIANTS: Record<NavVariant, string> = {
  header: 'text-[16px] leading-none font-semibold',
  footer: 'text-[18px] leading-[1.5] font-normal',
  uppercase: 'text-[20px] leading-[1.2] font-normal uppercase',
}

interface NavigationLinkProps {
  href: string
  children: React.ReactNode
  variant?: NavVariant
  className?: string
}

/** Reusable text link styles from the reference component set. */
export function NavigationLink({ href, children, variant = 'header', className = '' }: NavigationLinkProps) {
  return (
    <a
      href={href}
      className={`font-body text-ink-pure no-underline transition-colors duration-[180ms] ease-in-out hover:text-nb-red focus-visible:text-nb-red ${
        NAV_VARIANTS[variant] || NAV_VARIANTS.header
      } ${className}`}
    >
      {children}
    </a>
  )
}

type ActionVariant = 'red' | 'outline' | 'hero' | 'hero-outline' | 'underlined' | 'cream-outline'

const ACTION_VARIANTS: Record<ActionVariant, string> = {
  red: 'min-h-[52px] px-[26px] text-[17px] bg-nb-red border-nb-red text-cream hover:bg-ink hover:border-ink',
  outline: 'min-h-[52px] px-[26px] text-[17px] border-nb-red bg-transparent text-ink hover:bg-nb-red hover:text-cream',
  hero: 'min-h-[58px] px-[34px] text-[19px] bg-nb-red border-ink text-cream hover:bg-ink',
  'hero-outline': 'min-h-[58px] px-[34px] text-[19px] bg-cream border-ink text-ink hover:bg-ink hover:text-cream',
  underlined: 'min-h-[52px] px-2 text-[17px] border-transparent bg-transparent text-ink underline underline-offset-4 hover:text-nb-red',
  'cream-outline': 'min-h-[52px] px-[26px] text-[17px] border-cream bg-transparent text-cream hover:bg-cream hover:text-nb-red',
}

const ARROW_VARIANTS: Partial<Record<ActionVariant, string>> = {
  outline: 'text-nb-red group-hover:text-cream',
  'cream-outline': 'text-cream group-hover:text-nb-red',
}

interface ActionButtonProps {
  children: React.ReactNode
  href?: string
  onClick?: React.MouseEventHandler<HTMLElement>
  variant?: ActionVariant
  arrow?: boolean
  className?: string
}

/** A link when href is supplied; otherwise a real button. */
export function ActionButton({
  children,
  href,
  onClick,
  variant = 'red',
  arrow = true,
  className = '',
}: ActionButtonProps) {
  const sharedClass = `group inline-flex cursor-pointer items-center justify-center gap-[10px] rounded-full border-2 font-body font-semibold leading-none whitespace-nowrap no-underline transition-[background-color,color,border-color,transform] duration-[180ms] ease-in-out active:scale-[0.97] focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-[3px] motion-reduce:transition-none ${
    ACTION_VARIANTS[variant] || ACTION_VARIANTS.red
  } ${className}`

  const content = (
    <>
      <span>{children}</span>
      {arrow && (
        <span
          aria-hidden="true"
          className={`inline-block text-[24px] transition-transform duration-[180ms] ease-in-out group-hover:translate-x-1 motion-reduce:transition-none ${
            ARROW_VARIANTS[variant] || ''
          }`}
        >
          →
        </span>
      )}
    </>
  )

  if (href) {
    return (
      <a href={href} onClick={onClick} className={sharedClass}>
        {content}
      </a>
    )
  }

  return (
    <button type="button" onClick={onClick} className={sharedClass}>
      {content}
    </button>
  )
}

interface RoundArrowButtonProps {
  href?: string
  onClick?: React.MouseEventHandler<HTMLElement>
  label?: string
  className?: string
}

export function RoundArrowButton({ href, onClick, label = 'Continue', className = '' }: RoundArrowButtonProps) {
  const sharedClass = `group inline-flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border-0 bg-nb-red font-body text-[26px] font-semibold leading-none text-cream no-underline focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-[3px] ${className}`
  const icon = (
    <span
      aria-hidden="true"
      className="transition-transform duration-[180ms] ease-in-out group-hover:translate-x-1 motion-reduce:transition-none"
    >
      →
    </span>
  )
  if (href) {
    return (
      <a href={href} onClick={onClick} aria-label={label} className={sharedClass}>
        {icon}
      </a>
    )
  }
  return (
    <button type="button" onClick={onClick} aria-label={label} className={sharedClass}>
      {icon}
    </button>
  )
}

type StickerKind = 'numberOne' | 'new' | 'hot'

const STICKERS: Record<StickerKind, { src: string; alt: string }> = {
  numberOne: { src: '/assets/sticker-number-one-transparent.png', alt: 'Number one' },
  new: { src: '/assets/sticker-new-transparent.png', alt: 'New' },
  hot: { src: '/assets/sticker-hot.png', alt: 'Hot' },
}

interface StickerProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  kind?: StickerKind
}

export function Sticker({ kind = 'new', className = '', alt, ...props }: StickerProps) {
  const sticker = STICKERS[kind] || STICKERS.new
  return (
    <img
      src={sticker.src}
      alt={alt ?? sticker.alt}
      draggable={false}
      className={`block h-auto w-full object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.18)] transition-transform duration-[250ms] ease-[cubic-bezier(.34,1.56,.64,1)] hover:scale-[1.08] hover:-rotate-4 motion-reduce:transition-none ${className}`}
      {...props}
    />
  )
}

interface ProductCardProps {
  name: string
  price?: string
  image?: string | null
  imageAlt?: string
  badge?: string
  href?: string
  onClick?: () => void
  className?: string
  children?: React.ReactNode
}

/** Image card can be linked, clickable, or displayed as a non-interactive preview. */
export function ProductCard({
  name,
  price,
  image,
  imageAlt,
  badge,
  href,
  onClick,
  className = '',
  children,
}: ProductCardProps) {
  const interactive = Boolean(href || onClick)
  const sharedClass = `group relative flex min-w-0 flex-col rounded-[14px] bg-card px-[18px] pt-[22px] pb-5 text-center text-ink-pure no-underline transition-[transform,box-shadow] duration-200 ease-in-out motion-reduce:transition-none ${
    interactive ? 'cursor-pointer hover:-translate-y-1 hover:shadow-[0_10px_22px_rgba(0,0,0,0.1)]' : ''
  } ${className}`

  const inner = (
    <>
      {badge && (
        <span className="absolute top-[14px] left-[14px] z-[1] rounded-full bg-nb-red px-[10px] py-[7px] font-body text-[12px] font-bold leading-none text-cream">
          {badge}
        </span>
      )}
      <div className="flex min-h-[210px] flex-1 items-center justify-center overflow-hidden">
        {image ? (
          <img
            src={image}
            alt={imageAlt ?? name}
            loading="lazy"
            className="block aspect-square w-full max-w-[244px] object-cover transition-transform duration-300 ease-out group-hover:scale-[1.05] motion-reduce:transition-none"
          />
        ) : (
          <div className="grid aspect-[1.3] w-[72%] place-items-center rounded-full bg-white/[0.38] font-body text-[12px] font-normal transition-transform duration-300 group-hover:scale-[1.03]">
            FRESHLY MADE
          </div>
        )}
      </div>
      <div className="pt-3">
        <h3 className="m-0 font-body text-[16px] font-bold leading-[1.15]">{name}</h3>
        {price && (
          <p className="mt-2 mb-0 font-body text-[14px] font-bold leading-[1.1] text-nb-red">{price}</p>
        )}
      </div>
      {children}
    </>
  )

  if (href) {
    return (
      <a href={href} className={sharedClass}>
        {inner}
      </a>
    )
  }

  return (
    <article
      {...(onClick
        ? {
            onClick,
            role: 'button',
            tabIndex: 0,
            onKeyDown: (e: React.KeyboardEvent<HTMLElement>) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                onClick()
              }
            },
          }
        : {})}
      className={sharedClass}
    >
      {inner}
    </article>
  )
}

const POLAROID_POS_CLASSES: Record<number, string> = {
  0: 'z-[3] -rotate-[3deg] group-hover:-rotate-[1deg] group-hover:-translate-y-[6px]',
  1: 'z-[2] rotate-[5deg] translate-x-[4%] translate-y-[1%]',
  2: 'z-[1] -rotate-[8deg] -translate-x-[5%] translate-y-[3%]',
}

interface PhotoItem {
  src: string
  alt?: string
  caption?: string
}

interface PhotoStackProps {
  photos?: PhotoItem[]
  hint?: string
  className?: string
}

/** Click or use the dot controls to shuffle a stack of up to three photos. */
export function PhotoStack({ photos = [], hint = 'click for more ↻', className = '' }: PhotoStackProps) {
  const pics = photos.slice(0, 3)
  const [active, setActive] = useState(0)
  if (!pics.length) return null
  const index = active % pics.length
  return (
    <div className={`flex w-[min(100%,500px)] flex-col items-center ${className}`}>
      <button
        type="button"
        aria-label="Show next photo"
        onClick={() => setActive((index + 1) % pics.length)}
        className="group relative aspect-[1/1.12] w-full cursor-pointer border-0 bg-transparent p-0 [-webkit-tap-highlight-color:transparent] focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-[3px]"
      >
        {pics.map((photo, i) => {
          const position = (i - index + pics.length) % pics.length
          return (
            <figure
              key={photo.src}
              className={`absolute inset-0 m-0 bg-white px-[3.2%] pt-[3.2%] pb-[15%] shadow-[0_30px_60px_-22px_#0006,0_2px_6px_#0002] transition-transform duration-[600ms] ease-[cubic-bezier(.22,1,.36,1)] motion-reduce:transition-none ${
                POLAROID_POS_CLASSES[position] || POLAROID_POS_CLASSES[2]
              }`}
            >
              <img src={photo.src} alt={photo.alt || ''} loading="lazy" className="block h-full w-full object-cover" />
              {photo.caption && (
                <figcaption className="absolute right-0 bottom-[4.2%] left-0 -rotate-[1.5deg] text-center font-marker text-[clamp(14px,2vw,28px)] font-normal text-[#1b1b1b]">
                  {photo.caption}
                </figcaption>
              )}
            </figure>
          )
        })}
        <span
          aria-hidden="true"
          className="absolute -top-[2.5%] -left-[4%] z-[5] h-[6.5%] w-[22%] -rotate-[38deg] bg-[rgba(255,236,170,0.78)] shadow-[0_1px_2px_#0002]"
        />
        <span
          aria-hidden="true"
          className="absolute -top-[2.5%] -right-[4%] z-[5] h-[6.5%] w-[22%] rotate-[38deg] bg-[rgba(255,236,170,0.78)] shadow-[0_1px_2px_#0002]"
        />
      </button>
      {pics.length > 1 && (
        <div className="mt-[clamp(32px,4vw,60px)] flex flex-col items-center gap-[10px]">
          <button
            type="button"
            onClick={() => setActive((index + 1) % pics.length)}
            className="cursor-pointer border-0 bg-transparent p-0 font-marker text-[16px] text-ink opacity-55"
          >
            {hint}
          </button>
          <div className="flex gap-2" aria-label="Choose a photo">
            {pics.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={i === index}
                className={`h-[10px] w-[10px] cursor-pointer rounded-full border-0 p-0 focus-visible:outline-[3px] focus-visible:outline-ink focus-visible:outline-offset-[3px] ${
                  i === index ? 'scale-[1.15] bg-nb-red opacity-100' : 'bg-ink opacity-20'
                }`}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

interface PhotoTileProps {
  image: string
  alt?: string
  label?: string
  href?: string
  className?: string
}

/** Reusable rounded image banner from the reference. */
export function PhotoTile({ image, alt = '', label, href, className = '' }: PhotoTileProps) {
  const sharedClass = `group relative block aspect-[2.03/1] w-full overflow-hidden rounded-[16px] text-white no-underline after:absolute after:inset-0 after:bg-[#0003] after:content-[''] ${className}`
  const inner = (
    <>
      <img
        src={image}
        alt={alt}
        loading="lazy"
        className="block h-full w-full object-cover transition-transform duration-400 ease-in-out group-hover:scale-[1.04] motion-reduce:transition-none"
      />
      {label && (
        <span className="absolute inset-0 z-[1] grid place-items-center text-center font-brand text-[clamp(24px,3vw,48px)] font-normal leading-none">
          {label}
        </span>
      )}
    </>
  )
  if (href) {
    return (
      <a href={href} className={sharedClass}>
        {inner}
      </a>
    )
  }
  return <div className={sharedClass}>{inner}</div>
}
