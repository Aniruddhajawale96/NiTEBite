import React, { useState } from 'react'
import { type CartItem, useCart } from '../context/CartContext'

const DELIVERY_FEE = 49

function OrderSummary({ items, subtotal }: { items: CartItem[]; subtotal: number }) {
  return (
    <aside
      className="sticky top-[100px] rounded-[20px] bg-card p-[clamp(24px,3vw,36px)] max-[1000px]:static max-[1000px]:order-[-1]"
      aria-label="Order summary"
    >
      <h2 className="m-0 mb-5 font-brand text-[22px] font-normal leading-none tracking-[-0.02em]">
        YOUR ORDER
      </h2>
      <div className="mb-4 flex flex-col gap-3">
        {items.map((item) => (
          <div className="grid grid-cols-[28px_1fr_auto] items-start gap-2" key={item.id}>
            <div className="font-body text-[13px] font-bold leading-[1.4] text-nb-red">{item.qty}×</div>
            <div className="font-body text-[13px] font-normal leading-[1.4] text-ink">{item.name}</div>
            <div className="font-body text-[13px] font-bold leading-none whitespace-nowrap text-ink">
              ₹{(item.price * item.qty).toLocaleString('en-IN')}
            </div>
          </div>
        ))}
      </div>
      <div className="my-4 border-t-[1.5px] border-black/10" />
      <div className="flex justify-between gap-3 font-body text-[14px] font-normal leading-[1.6] text-muted">
        <span>Subtotal</span>
        <span>₹{subtotal.toLocaleString('en-IN')}</span>
      </div>
      <div className="flex justify-between gap-3 font-body text-[14px] font-normal leading-[1.6] text-muted">
        <span>Delivery</span>
        <span>₹{DELIVERY_FEE}</span>
      </div>
      <div className="mt-[10px] flex justify-between gap-3 border-t-[1.5px] border-black/12 pt-[14px] font-body text-[18px] font-bold leading-none text-ink">
        <span>TOTAL</span>
        <span>₹{(subtotal + DELIVERY_FEE).toLocaleString('en-IN')}</span>
      </div>
      <p className="m-0 mt-[14px] font-body text-[12px] font-light leading-[1.4] text-muted">
        Prices are illustrative. Confirm before placing a real order.
      </p>
    </aside>
  )
}

const STEPS = ['DELIVERY', 'PAYMENT', 'REVIEW'] as const

const fieldLabelClass =
  'flex flex-col gap-[6px] col-span-full [&_span]:font-body [&_span]:text-[11px] [&_span]:font-bold [&_span]:leading-none [&_span]:tracking-[0.08em] [&_span]:text-muted [&_span]:uppercase'
const fieldHalfClass =
  'flex flex-col gap-[6px] [&_span]:font-body [&_span]:text-[11px] [&_span]:font-bold [&_span]:leading-none [&_span]:tracking-[0.08em] [&_span]:text-muted [&_span]:uppercase'
const inputClass =
  'rounded-[10px] border-[1.5px] border-black/[0.14] bg-white px-4 py-[14px] font-body text-[16px] font-light leading-none text-ink outline-none transition-[border-color] duration-150 focus:border-ink'
const primaryBtnClass =
  'inline-flex min-h-[52px] cursor-pointer items-center gap-[10px] rounded-full border-0 bg-nb-red px-8 font-body text-[16px] font-semibold leading-none text-cream transition-colors duration-[180ms] hover:bg-ink disabled:cursor-not-allowed disabled:bg-card disabled:text-muted'

interface DeliveryForm {
  name: string
  phone: string
  email: string
  address: string
  city: string
  pin: string
  type: 'delivery' | 'pickup'
}

interface PaymentForm {
  method: 'upi' | 'card' | 'cod'
  upi: string
  card: string
  expiry: string
  cvv: string
}

export default function Checkout() {
  const { items, subtotal, clear } = useCart()
  const [step, setStep] = useState(0)
  const [placed, setPlaced] = useState(false)

  const [delivery, setDelivery] = useState<DeliveryForm>({
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    pin: '',
    type: 'delivery',
  })
  const [payment, setPayment] = useState<PaymentForm>({
    method: 'upi',
    upi: '',
    card: '',
    expiry: '',
    cvv: '',
  })

  const setD = (k: keyof DeliveryForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDelivery((d) => ({ ...d, [k]: e.target.value }))
  const setP = (k: keyof PaymentForm) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setPayment((p) => ({ ...p, [k]: e.target.value }))

  const deliveryComplete =
    Boolean(delivery.name && delivery.phone && delivery.email) &&
    (delivery.type === 'pickup' || Boolean(delivery.address && delivery.city && delivery.pin))
  const paymentComplete =
    payment.method === 'cod' ||
    (payment.method === 'upi' ? Boolean(payment.upi) : Boolean(payment.card && payment.expiry && payment.cvv))

  if (items.length === 0 && !placed) {
    return (
      <main className="mx-auto max-w-[1440px] px-8 pt-[clamp(40px,5vw,72px)] pb-[clamp(64px,7vw,96px)] max-[600px]:px-5">
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-5 py-10 text-center">
          <h1 className="m-0 font-brand text-[clamp(28px,4vw,52px)] font-normal leading-none tracking-[-0.03em]">
            NOTHING TO CHECK OUT
          </h1>
          <p className="m-0 max-w-[440px] font-body text-[clamp(15px,1.2vw,18px)] font-light leading-[1.5] text-muted">
            Your cart is empty. Add something from the menu first.
          </p>
          <a
            href="/menu"
            className="mt-2 inline-flex min-h-[52px] items-center rounded-full bg-nb-red px-8 font-body text-[16px] font-semibold leading-none text-cream no-underline transition-colors duration-[180ms] hover:bg-ink"
          >
            GO TO MENU →
          </a>
        </div>
      </main>
    )
  }

  if (placed) {
    return (
      <main className="mx-auto max-w-[1440px] px-8 pt-[clamp(40px,5vw,72px)] pb-[clamp(64px,7vw,96px)] max-[600px]:px-5">
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-5 py-10 text-center">
          <span className="text-[72px]" aria-hidden="true">🎉</span>
          <h1 className="m-0 font-brand text-[clamp(28px,4vw,52px)] font-normal leading-none tracking-[-0.03em]">
            ORDER PLACED!
          </h1>
          <p className="m-0 max-w-[440px] font-body text-[clamp(15px,1.2vw,18px)] font-light leading-[1.5] text-muted">
            Thanks, {delivery.name || 'friend'}! Your order is confirmed and will be with you soon.
            This is a demo — no real order was placed.
          </p>
          <a
            href="/"
            className="mt-2 inline-flex min-h-[52px] items-center rounded-full bg-nb-red px-8 font-body text-[16px] font-semibold leading-none text-cream no-underline transition-colors duration-[180ms] hover:bg-ink"
          >
            BACK HOME →
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-[1440px] px-8 pt-[clamp(40px,5vw,72px)] pb-[clamp(64px,7vw,96px)] max-[600px]:px-5">
      <div className="grid grid-cols-[1fr_380px] items-start gap-[clamp(32px,4vw,64px)] max-[1000px]:grid-cols-1">
        <div>
          <h1 className="m-0 mb-9 font-brand text-[clamp(36px,5vw,64px)] font-normal leading-[0.95] tracking-[-0.03em]">
            CHECKOUT
          </h1>

          <div className="mb-10 flex gap-0 border-b-2 border-card max-[600px]:overflow-x-auto" role="list">
            {STEPS.map((s, i) => {
              const active = i === step
              const done = i < step
              return (
                <div
                  key={s}
                  role="listitem"
                  aria-current={active ? 'step' : undefined}
                  className={`-mb-[2px] flex items-center gap-[10px] border-b-2 px-6 pt-0 pb-4 font-body text-[13px] font-semibold leading-none tracking-[0.06em] max-[600px]:px-3 max-[600px]:whitespace-nowrap ${
                    active
                      ? 'border-nb-red text-ink'
                      : done
                      ? 'border-transparent text-nb-red'
                      : 'border-transparent text-muted'
                  }`}
                >
                  <span
                    className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full border-2 text-[12px] ${
                      active || done ? 'border-nb-red bg-nb-red text-white' : 'border-current'
                    }`}
                  >
                    {done ? '✓' : i + 1}
                  </span>
                  <span>{s}</span>
                </div>
              )
            })}
          </div>

          {step === 0 && (
            <section aria-label="Delivery details">
              <h2 className="m-0 mb-6 font-brand text-[clamp(22px,2.5vw,32px)] font-normal leading-none tracking-[-0.02em]">
                DELIVERY DETAILS
              </h2>

              <div className="mb-7 flex flex-wrap gap-[10px]" role="radiogroup" aria-label="Order type">
                {(['delivery', 'pickup'] as const).map((t) => {
                  const isActive = delivery.type === t
                  return (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setDelivery((d) => ({ ...d, type: t }))}
                      className={`inline-flex min-h-[42px] cursor-pointer items-center gap-[6px] rounded-full border-2 px-5 font-body text-[14px] font-semibold leading-none tracking-[0.04em] transition-[border-color,background-color,color] duration-150 ${
                        isActive
                          ? 'border-ink bg-ink text-cream'
                          : 'border-black/[0.14] bg-transparent text-ink'
                      }`}
                    >
                      {t === 'delivery' ? '🛵 DELIVERY' : '🏃 PICKUP'}
                    </button>
                  )
                })}
              </div>

              <div className="mb-7 grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
                <label className={fieldHalfClass}>
                  <span>FULL NAME *</span>
                  <input type="text" placeholder="Your name" value={delivery.name} onChange={setD('name')} required className={inputClass} />
                </label>
                <label className={fieldHalfClass}>
                  <span>PHONE *</span>
                  <input type="tel" placeholder="+91 98765 43210" value={delivery.phone} onChange={setD('phone')} required className={inputClass} />
                </label>
                <label className={fieldLabelClass}>
                  <span>EMAIL *</span>
                  <input type="email" placeholder="you@email.com" value={delivery.email} onChange={setD('email')} required className={inputClass} />
                </label>
                {delivery.type === 'delivery' && (
                  <>
                    <label className={fieldLabelClass}>
                      <span>DELIVERY ADDRESS *</span>
                      <input type="text" placeholder="Street, building, floor" value={delivery.address} onChange={setD('address')} required className={inputClass} />
                    </label>
                    <label className={fieldHalfClass}>
                      <span>CITY *</span>
                      <input type="text" placeholder="City" value={delivery.city} onChange={setD('city')} required className={inputClass} />
                    </label>
                    <label className={fieldHalfClass}>
                      <span>PIN CODE *</span>
                      <input type="text" placeholder="110001" maxLength={6} value={delivery.pin} onChange={setD('pin')} required className={inputClass} />
                    </label>
                  </>
                )}
              </div>

              <button
                type="button"
                className={primaryBtnClass}
                disabled={!deliveryComplete}
                onClick={() => setStep(1)}
              >
                CONTINUE TO PAYMENT →
              </button>
            </section>
          )}

          {step === 1 && (
            <section aria-label="Payment">
              <h2 className="m-0 mb-6 font-brand text-[clamp(22px,2.5vw,32px)] font-normal leading-none tracking-[-0.02em]">
                PAYMENT
              </h2>

              <div className="mb-7 flex flex-wrap gap-[10px]" role="radiogroup" aria-label="Payment method">
                {(
                  [
                    { id: 'upi', label: '📱 UPI' },
                    { id: 'card', label: '💳 CARD' },
                    { id: 'cod', label: '💵 CASH' },
                  ] as const
                ).map((m) => {
                  const isActive = payment.method === m.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => setPayment((p) => ({ ...p, method: m.id }))}
                      className={`inline-flex min-h-[42px] cursor-pointer items-center gap-[6px] rounded-full border-2 px-5 font-body text-[14px] font-semibold leading-none tracking-[0.04em] transition-[border-color,background-color,color] duration-150 ${
                        isActive
                          ? 'border-ink bg-ink text-cream'
                          : 'border-black/[0.14] bg-transparent text-ink'
                      }`}
                    >
                      {m.label}
                    </button>
                  )
                })}
              </div>

              <div className="mb-7 grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
                {payment.method === 'upi' && (
                  <label className={fieldLabelClass}>
                    <span>UPI ID *</span>
                    <input type="text" placeholder="yourname@upi" value={payment.upi} onChange={setP('upi')} className={inputClass} />
                  </label>
                )}
                {payment.method === 'card' && (
                  <>
                    <label className={fieldLabelClass}>
                      <span>CARD NUMBER *</span>
                      <input type="text" placeholder="1234 5678 9012 3456" maxLength={19} value={payment.card} onChange={setP('card')} className={inputClass} />
                    </label>
                    <label className={fieldHalfClass}>
                      <span>EXPIRY *</span>
                      <input type="text" placeholder="MM/YY" maxLength={5} value={payment.expiry} onChange={setP('expiry')} className={inputClass} />
                    </label>
                    <label className={fieldHalfClass}>
                      <span>CVV *</span>
                      <input type="password" placeholder="•••" maxLength={4} value={payment.cvv} onChange={setP('cvv')} className={inputClass} />
                    </label>
                  </>
                )}
                {payment.method === 'cod' && (
                  <p className="col-span-full m-0 font-body text-[16px] font-light leading-[1.5] text-muted">
                    Pay with cash when your order arrives. Easy.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-[14px]">
                <button
                  type="button"
                  onClick={() => setStep(0)}
                  className="cursor-pointer border-0 bg-transparent p-0 font-body text-[15px] font-semibold leading-none text-muted underline underline-offset-[3px] hover:text-ink"
                >
                  ← BACK
                </button>
                <button
                  type="button"
                  className={primaryBtnClass}
                  disabled={!paymentComplete}
                  onClick={() => setStep(2)}
                >
                  REVIEW ORDER →
                </button>
              </div>
            </section>
          )}

          {step === 2 && (
            <section aria-label="Review your order">
              <h2 className="m-0 mb-6 font-brand text-[clamp(22px,2.5vw,32px)] font-normal leading-none tracking-[-0.02em]">
                REVIEW YOUR ORDER
              </h2>

              <div className="mb-6 grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
                <div className="rounded-[14px] bg-card px-6 py-5">
                  <strong className="mb-[10px] block font-body text-[12px] font-bold leading-none tracking-[0.08em] text-nb-red uppercase">
                    DELIVERING TO
                  </strong>
                  <p className="m-0 mb-1 font-body text-[15px] font-light leading-[1.5] text-muted">{delivery.name}</p>
                  {delivery.type === 'delivery' ? (
                    <p className="m-0 mb-1 font-body text-[15px] font-light leading-[1.5] text-muted">
                      {delivery.address}, {delivery.city} — {delivery.pin}
                    </p>
                  ) : (
                    <p className="m-0 mb-1 font-body text-[15px] font-light leading-[1.5] text-muted">Pickup at store</p>
                  )}
                  <p className="m-0 mb-1 font-body text-[15px] font-light leading-[1.5] text-muted">
                    {delivery.phone} · {delivery.email}
                  </p>
                </div>
                <div className="rounded-[14px] bg-card px-6 py-5">
                  <strong className="mb-[10px] block font-body text-[12px] font-bold leading-none tracking-[0.08em] text-nb-red uppercase">
                    PAYMENT
                  </strong>
                  <p className="m-0 mb-1 font-body text-[15px] font-light leading-[1.5] text-muted">
                    {payment.method === 'upi' && `UPI — ${payment.upi}`}
                    {payment.method === 'card' && `Card ending ${payment.card.slice(-4)}`}
                    {payment.method === 'cod' && 'Cash on delivery'}
                  </p>
                </div>
              </div>

              <p className="mb-6 font-body text-[13px] font-light leading-[1.4] text-muted">
                This is a demo — no real order will be placed and no payment will be processed.
              </p>

              <div className="flex flex-wrap items-center gap-[14px]">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="cursor-pointer border-0 bg-transparent p-0 font-body text-[15px] font-semibold leading-none text-muted underline underline-offset-[3px] hover:text-ink"
                >
                  ← BACK
                </button>
                <button
                  type="button"
                  className={primaryBtnClass}
                  onClick={() => { clear(); setPlaced(true); window.scrollTo(0, 0) }}
                >
                  PLACE ORDER →
                </button>
              </div>
            </section>
          )}
        </div>

        <OrderSummary items={items} subtotal={subtotal} />
      </div>
    </main>
  )
}
