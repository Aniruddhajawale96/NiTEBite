import React, { useState } from 'react'
import { useCart } from '../context/CartContext'
import '../styles/checkout.css'

const DELIVERY_FEE = 49

function OrderSummary({ items, subtotal }) {
  return (
    <aside className="co-summary" aria-label="Order summary">
      <h2 className="co-summary__title">YOUR ORDER</h2>
      <div className="co-summary__items">
        {items.map(item => (
          <div className="co-summary__item" key={item.id}>
            <div className="co-summary__item-qty">{item.qty}×</div>
            <div className="co-summary__item-name">{item.name}</div>
            <div className="co-summary__item-price">₹{(item.price * item.qty).toLocaleString('en-IN')}</div>
          </div>
        ))}
      </div>
      <div className="co-summary__divider" />
      <div className="co-summary__line">
        <span>Subtotal</span>
        <span>₹{subtotal.toLocaleString('en-IN')}</span>
      </div>
      <div className="co-summary__line">
        <span>Delivery</span>
        <span>₹{DELIVERY_FEE}</span>
      </div>
      <div className="co-summary__total">
        <span>TOTAL</span>
        <span>₹{(subtotal + DELIVERY_FEE).toLocaleString('en-IN')}</span>
      </div>
      <p className="co-summary__note">Prices are illustrative. Confirm before placing a real order.</p>
    </aside>
  )
}

const STEPS = ['DELIVERY', 'PAYMENT', 'REVIEW']

export default function Checkout() {
  const { items, subtotal, clear } = useCart()
  const [step, setStep] = useState(0)
  const [placed, setPlaced] = useState(false)

  const [delivery, setDelivery] = useState({
    name: '', phone: '', email: '',
    address: '', city: '', pin: '',
    type: 'delivery',
  })
  const [payment, setPayment] = useState({ method: 'upi', upi: '', card: '', expiry: '', cvv: '' })

  const setD = k => e => setDelivery(d => ({ ...d, [k]: e.target.value }))
  const setP = k => e => setPayment(p => ({ ...p, [k]: e.target.value }))

  const deliveryComplete = delivery.name && delivery.phone && delivery.email && delivery.address && delivery.city && delivery.pin
  const paymentComplete  = payment.method === 'cod' || (payment.method === 'upi' ? payment.upi : payment.card && payment.expiry && payment.cvv)

  if (items.length === 0 && !placed) {
    return (
      <main className="co-page">
        <div className="co-empty">
          <h1 className="co-empty__title">NOTHING TO CHECK OUT</h1>
          <p className="co-empty__body">Your cart is empty. Add something from the menu first.</p>
          <a className="co-empty__btn" href="/menu">GO TO MENU →</a>
        </div>
      </main>
    )
  }

  if (placed) {
    return (
      <main className="co-page">
        <div className="co-success">
          <span className="co-success__icon" aria-hidden="true">🎉</span>
          <h1 className="co-success__title">ORDER PLACED!</h1>
          <p className="co-success__body">
            Thanks, {delivery.name || 'friend'}! Your order is confirmed and will be with you soon.
            This is a demo — no real order was placed.
          </p>
          <a className="co-success__btn" href="/">BACK HOME →</a>
        </div>
      </main>
    )
  }

  return (
    <main className="co-page">
      <div className="co-wrap">

        {/* Left: form */}
        <div className="co-form-col">
          <h1 className="co-title">CHECKOUT</h1>

          {/* Step progress */}
          <div className="co-steps" role="list">
            {STEPS.map((s, i) => (
              <div
                key={s}
                className={`co-step${i === step ? ' co-step--active' : ''}${i < step ? ' co-step--done' : ''}`}
                role="listitem"
                aria-current={i === step ? 'step' : undefined}
              >
                <span className="co-step__num">{i < step ? '✓' : i + 1}</span>
                <span className="co-step__label">{s}</span>
              </div>
            ))}
          </div>

          {/* Step 0: Delivery */}
          {step === 0 && (
            <section className="co-section" aria-label="Delivery details">
              <h2 className="co-section__title">DELIVERY DETAILS</h2>

              {/* Order type toggle */}
              <div className="co-toggle" role="radiogroup" aria-label="Order type">
                {['delivery', 'pickup'].map(t => (
                  <button
                    key={t}
                    type="button"
                    role="radio"
                    aria-checked={delivery.type === t}
                    className={`co-toggle__btn${delivery.type === t ? ' co-toggle__btn--active' : ''}`}
                    onClick={() => setDelivery(d => ({ ...d, type: t }))}
                  >
                    {t === 'delivery' ? '🛵 DELIVERY' : '🏃 PICKUP'}
                  </button>
                ))}
              </div>

              <div className="co-fields">
                <label className="co-field co-field--half">
                  <span>FULL NAME *</span>
                  <input type="text" placeholder="Your name" value={delivery.name} onChange={setD('name')} required />
                </label>
                <label className="co-field co-field--half">
                  <span>PHONE *</span>
                  <input type="tel" placeholder="+91 98765 43210" value={delivery.phone} onChange={setD('phone')} required />
                </label>
                <label className="co-field">
                  <span>EMAIL *</span>
                  <input type="email" placeholder="you@email.com" value={delivery.email} onChange={setD('email')} required />
                </label>
                {delivery.type === 'delivery' && <>
                  <label className="co-field">
                    <span>DELIVERY ADDRESS *</span>
                    <input type="text" placeholder="Street, building, floor" value={delivery.address} onChange={setD('address')} required />
                  </label>
                  <label className="co-field co-field--half">
                    <span>CITY *</span>
                    <input type="text" placeholder="City" value={delivery.city} onChange={setD('city')} required />
                  </label>
                  <label className="co-field co-field--half">
                    <span>PIN CODE *</span>
                    <input type="text" placeholder="110001" maxLength={6} value={delivery.pin} onChange={setD('pin')} required />
                  </label>
                </>}
              </div>

              <button
                type="button"
                className="co-next"
                disabled={!deliveryComplete}
                onClick={() => setStep(1)}
              >
                CONTINUE TO PAYMENT →
              </button>
            </section>
          )}

          {/* Step 1: Payment */}
          {step === 1 && (
            <section className="co-section" aria-label="Payment">
              <h2 className="co-section__title">PAYMENT</h2>

              <div className="co-toggle" role="radiogroup" aria-label="Payment method">
                {[
                  { id: 'upi',  label: '📱 UPI'   },
                  { id: 'card', label: '💳 CARD'  },
                  { id: 'cod',  label: '💵 CASH'  },
                ].map(m => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={payment.method === m.id}
                    className={`co-toggle__btn${payment.method === m.id ? ' co-toggle__btn--active' : ''}`}
                    onClick={() => setP('method')({ target: { value: m.id } })}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              <div className="co-fields">
                {payment.method === 'upi' && (
                  <label className="co-field">
                    <span>UPI ID *</span>
                    <input type="text" placeholder="yourname@upi" value={payment.upi} onChange={setP('upi')} />
                  </label>
                )}
                {payment.method === 'card' && <>
                  <label className="co-field">
                    <span>CARD NUMBER *</span>
                    <input type="text" placeholder="1234 5678 9012 3456" maxLength={19} value={payment.card} onChange={setP('card')} />
                  </label>
                  <label className="co-field co-field--half">
                    <span>EXPIRY *</span>
                    <input type="text" placeholder="MM/YY" maxLength={5} value={payment.expiry} onChange={setP('expiry')} />
                  </label>
                  <label className="co-field co-field--half">
                    <span>CVV *</span>
                    <input type="password" placeholder="•••" maxLength={4} value={payment.cvv} onChange={setP('cvv')} />
                  </label>
                </>}
                {payment.method === 'cod' && (
                  <p className="co-cod-note">Pay with cash when your order arrives. Easy.</p>
                )}
              </div>

              <div className="co-nav">
                <button type="button" className="co-back" onClick={() => setStep(0)}>← BACK</button>
                <button
                  type="button"
                  className="co-next"
                  disabled={!paymentComplete}
                  onClick={() => setStep(2)}
                >
                  REVIEW ORDER →
                </button>
              </div>
            </section>
          )}

          {/* Step 2: Review */}
          {step === 2 && (
            <section className="co-section" aria-label="Review your order">
              <h2 className="co-section__title">REVIEW YOUR ORDER</h2>

              <div className="co-review">
                <div className="co-review__block">
                  <strong>DELIVERING TO</strong>
                  <p>{delivery.name}</p>
                  {delivery.type === 'delivery'
                    ? <p>{delivery.address}, {delivery.city} — {delivery.pin}</p>
                    : <p>Pickup at store</p>}
                  <p>{delivery.phone} · {delivery.email}</p>
                </div>
                <div className="co-review__block">
                  <strong>PAYMENT</strong>
                  <p>
                    {payment.method === 'upi'  && `UPI — ${payment.upi}`}
                    {payment.method === 'card' && `Card ending ${payment.card.slice(-4)}`}
                    {payment.method === 'cod'  && 'Cash on delivery'}
                  </p>
                </div>
              </div>

              <p className="co-review__disclaimer">
                This is a demo — no real order will be placed and no payment will be processed.
              </p>

              <div className="co-nav">
                <button type="button" className="co-back" onClick={() => setStep(1)}>← BACK</button>
                <button
                  type="button"
                  className="co-place"
                  onClick={() => { clear(); setPlaced(true); window.scrollTo(0,0) }}
                >
                  PLACE ORDER →
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Right: summary */}
        <OrderSummary items={items} subtotal={subtotal} />

      </div>
    </main>
  )
}
