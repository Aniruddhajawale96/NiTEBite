import React from 'react'
import { useCart } from '../context/CartContext'
import '../styles/cart.css'

const REF = '/assets/reference/'

function EmptyCart() {
  return (
    <div className="cart-empty">
      <span className="cart-empty__icon" aria-hidden="true">🛒</span>
      <h2 className="cart-empty__title">YOUR CART IS EMPTY</h2>
      <p className="cart-empty__body">Looks like you haven't added anything yet. Head back to the menu and pick your favourites.</p>
      <a className="cart-empty__btn" href="/menu">VIEW MENU →</a>
    </div>
  )
}

function CartItem({ item }) {
  const { inc, dec, remove } = useCart()
  return (
    <div className="cart-item">
      <div className="cart-item__img">
        {item.image
          ? <img src={item.image} alt={item.name} loading="lazy" />
          : <div className="cart-item__placeholder" aria-hidden="true" />}
      </div>
      <div className="cart-item__info">
        <p className="cart-item__name">{item.name}</p>
        {item.badge && <span className="cart-item__badge">{item.badge}</span>}
      </div>
      <div className="cart-item__qty">
        <button type="button" aria-label="Decrease quantity" onClick={() => dec(item.id)}>−</button>
        <span>{item.qty}</span>
        <button type="button" aria-label="Increase quantity" onClick={() => inc(item.id)}>+</button>
      </div>
      <p className="cart-item__price">₹{(item.price * item.qty).toLocaleString('en-IN')}</p>
      <button type="button" className="cart-item__remove" aria-label={`Remove ${item.name}`} onClick={() => remove(item.id)}>×</button>
    </div>
  )
}

export default function Cart() {
  const { items, subtotal, clear } = useCart()

  const delivery = 49
  const total = items.length ? subtotal + delivery : 0

  return (
    <main className="cart-page">
      <div className="cart-wrap">

        {/* Left column */}
        <div className="cart-main">
          <div className="cart-header">
            <h1 className="cart-title">YOUR ORDER</h1>
            {items.length > 0 && (
              <button type="button" className="cart-clear" onClick={clear}>Clear all</button>
            )}
          </div>

          {items.length === 0
            ? <EmptyCart />
            : (
              <div className="cart-list">
                {items.map(item => <CartItem key={item.id} item={item} />)}
              </div>
            )}
        </div>

        {/* Right column — order summary */}
        {items.length > 0 && (
          <aside className="cart-summary" aria-label="Order summary">
            <h2 className="cart-summary__title">ORDER SUMMARY</h2>

            <div className="cart-summary__lines">
              <div className="cart-summary__line">
                <span>Subtotal ({items.reduce((s,i)=>s+i.qty,0)} items)</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="cart-summary__line">
                <span>Delivery</span>
                <span>₹{delivery}</span>
              </div>
              <div className="cart-summary__line cart-summary__line--total">
                <span>TOTAL</span>
                <span>₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <p className="cart-summary__note">Prices are illustrative. Confirm at checkout.</p>

            <a className="cart-summary__cta" href="/checkout">
              PROCEED TO CHECKOUT →
            </a>
            <a className="cart-summary__back" href="/menu">← Continue shopping</a>
          </aside>
        )}
      </div>
    </main>
  )
}
