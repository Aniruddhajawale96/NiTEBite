import React from 'react'
import { useCart } from '../context/CartContext'

function EmptyCart() {
  return (
    <div className="flex flex-col items-center gap-4 px-5 py-[clamp(60px,8vw,120px)] text-center">
      <span className="block text-[64px]" aria-hidden="true">🛒</span>
      <h2 className="m-0 font-brand text-[clamp(28px,3.5vw,44px)] font-normal leading-none tracking-[-0.03em]">
        YOUR CART IS EMPTY
      </h2>
      <p className="m-0 max-w-[400px] font-body text-[clamp(15px,1.2vw,18px)] font-light leading-[1.5] text-muted">
        Looks like you haven't added anything yet. Head back to the menu and pick your favourites.
      </p>
      <a
        href="/menu"
        className="inline-flex min-h-[52px] items-center gap-[10px] rounded-full bg-nb-red px-8 font-body text-[16px] font-semibold leading-none text-cream no-underline transition-colors duration-[180ms] hover:bg-ink"
      >
        VIEW MENU →
      </a>
    </div>
  )
}

function CartItem({ item }) {
  const { inc, dec, remove } = useCart()
  return (
    <div className="relative grid grid-cols-[80px_1fr_auto_auto_auto] items-center gap-5 border-b border-black/[0.07] py-5 first:border-t first:border-black/[0.07] max-[600px]:grid-cols-[64px_1fr] max-[600px]:grid-rows-[auto_auto] max-[600px]:gap-3">
      <div className="h-20 w-20 shrink-0 overflow-hidden rounded-[10px] bg-card max-[600px]:h-16 max-[600px]:w-16">
        {item.image
          ? <img src={item.image} alt={item.name} loading="lazy" className="block h-full w-full object-cover" />
          : <div className="h-full w-full bg-card" aria-hidden="true" />}
      </div>
      <div className="min-w-0">
        <p className="m-0 mb-[6px] font-body text-[15px] font-bold leading-[1.2] text-ink uppercase">
          {item.name}
        </p>
        {item.badge && (
          <span className="inline-block rounded-full bg-nb-red px-2 py-1 font-body text-[10px] font-bold leading-none tracking-[0.06em] text-cream">
            {item.badge}
          </span>
        )}
      </div>
      <div className="flex items-center gap-0 overflow-hidden rounded-full border-[1.5px] border-black/[0.14] max-[600px]:col-start-2 max-[600px]:justify-self-start">
        <button
          type="button"
          aria-label="Decrease quantity"
          onClick={() => dec(item.id)}
          className="flex h-9 w-9 cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-semibold leading-none text-ink transition-colors duration-150 hover:bg-card"
        >
          −
        </button>
        <span className="min-w-8 text-center font-body text-[15px] font-semibold leading-none">
          {item.qty}
        </span>
        <button
          type="button"
          aria-label="Increase quantity"
          onClick={() => inc(item.id)}
          className="flex h-9 w-9 cursor-pointer items-center justify-center border-0 bg-transparent font-body text-[20px] font-semibold leading-none text-ink transition-colors duration-150 hover:bg-card"
        >
          +
        </button>
      </div>
      <p className="m-0 font-body text-[16px] font-bold leading-none whitespace-nowrap text-nb-red max-[600px]:col-start-2">
        ₹{(item.price * item.qty).toLocaleString('en-IN')}
      </p>
      <button
        type="button"
        aria-label={`Remove ${item.name}`}
        onClick={() => remove(item.id)}
        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-0 bg-transparent text-[22px] text-muted transition-[background-color,color] duration-150 hover:bg-[#fee] hover:text-nb-red max-[600px]:absolute max-[600px]:top-2 max-[600px]:right-0"
      >
        ×
      </button>
    </div>
  )
}

export default function Cart() {
  const { items, subtotal, clear } = useCart()

  const delivery = 49
  const total = items.length ? subtotal + delivery : 0

  return (
    <main className="mx-auto min-h-[60vh] max-w-[1440px] px-8 pt-[clamp(40px,5vw,72px)] pb-[clamp(64px,7vw,96px)] max-[600px]:px-5">
      <div className="grid grid-cols-[1fr_380px] items-start gap-[clamp(32px,4vw,64px)] max-[1000px]:grid-cols-1">
        {/* Left column */}
        <div>
          <div className="mb-8 flex items-baseline justify-between gap-5">
            <h1 className="m-0 font-brand text-[clamp(36px,5vw,64px)] font-normal leading-[0.95] tracking-[-0.03em]">
              YOUR ORDER
            </h1>
            {items.length > 0 && (
              <button
                type="button"
                onClick={clear}
                className="cursor-pointer border-0 bg-transparent p-0 font-body text-[14px] font-semibold leading-none text-muted underline underline-offset-[3px] hover:text-nb-red"
              >
                Clear all
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <EmptyCart />
          ) : (
            <div className="flex flex-col gap-[2px]">
              {items.map(item => <CartItem key={item.id} item={item} />)}
            </div>
          )}
        </div>

        {/* Right column — order summary */}
        {items.length > 0 && (
          <aside
            className="sticky top-[100px] rounded-[20px] bg-card p-[clamp(24px,3vw,36px)] max-[1000px]:static"
            aria-label="Order summary"
          >
            <h2 className="m-0 mb-6 font-brand text-[24px] font-normal leading-none tracking-[-0.02em]">
              ORDER SUMMARY
            </h2>

            <div className="mb-5 flex flex-col gap-[14px]">
              <div className="flex justify-between gap-3 font-body text-[15px] font-normal leading-none text-muted">
                <span>Subtotal ({items.reduce((s, i) => s + i.qty, 0)} items)</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between gap-3 font-body text-[15px] font-normal leading-none text-muted">
                <span>Delivery</span>
                <span>₹{delivery}</span>
              </div>
              <div className="flex justify-between gap-3 border-t-[1.5px] border-black/12 pt-[14px] font-body text-[18px] font-bold leading-none text-ink">
                <span>TOTAL</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <p className="m-0 mb-5 font-body text-[12px] font-light leading-[1.4] text-muted">
              Prices are illustrative. Confirm at checkout.
            </p>

            <a
              href="/checkout"
              className="mb-[14px] flex min-h-[54px] w-full items-center justify-center gap-[10px] rounded-full bg-nb-red font-body text-[16px] font-semibold leading-none text-cream no-underline transition-colors duration-[180ms] hover:bg-ink"
            >
              PROCEED TO CHECKOUT →
            </a>
            <a
              href="/menu"
              className="block text-center font-body text-[14px] font-normal leading-none text-muted underline underline-offset-[3px] hover:text-ink"
            >
              ← Continue shopping
            </a>
          </aside>
        )}
      </div>
    </main>
  )
}
