import React, { useState } from 'react'
import { ProductCard } from '../components/ui/ReferenceComponents'
import { useCart } from '../context/CartContext'
import '../styles/menu.css'

const REF = '/assets/reference/'
const A = '/assets/'

function toSlug(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function toPriceInt(str) {
  return parseInt(str.replace(/[^\d]/g, ''), 10) || 0
}

const CATEGORIES = [
  {
    id: 'classic-maggi',
    label: 'CLASSIC MAGGI',
    items: [
      { name: 'Classic Masala Maggi', price: '₹99',  image: REF + 'classic-masala-maggi.png', badge: 'POPULAR' },
      { name: 'Vegetable Maggi',       price: '₹79',  image: null },
      { name: 'Butter Masala Maggi',   price: '₹109', image: null },
      { name: 'Corn Maggi',            price: '₹89',  image: null },
    ],
  },
  {
    id: 'cheesy-maggi',
    label: 'CHEESY MAGGI',
    items: [
      { name: 'Cheese Maggi',          price: '₹129', image: REF + 'cheese-maggi.png', badge: 'NEW' },
      { name: 'Cheese Corn Maggi',     price: '₹139', image: null },
      { name: 'Paneer Cheese Maggi',   price: '₹149', image: null },
      { name: 'Italian Cheese Maggi',  price: '₹159', image: null },
    ],
  },
  {
    id: 'spicy-maggi',
    label: 'SPICY MAGGI',
    items: [
      { name: 'Schezwan Maggi',        price: '₹99',  image: REF + 'maggi-fries.png', badge: 'HOT' },
      { name: 'Peri Peri Maggi',       price: '₹109', image: null },
      { name: 'Chilli Garlic Maggi',   price: '₹109', image: null },
      { name: 'Spicy Paneer Maggi',    price: '₹129', image: null },
    ],
  },
  {
    id: 'classic-fries',
    label: 'CLASSIC FRIES',
    items: [
      { name: 'Classic Salted Fries',  price: '₹69',  image: null },
      { name: 'Masala Fries',          price: '₹79',  image: null },
      { name: 'Black Pepper Fries',    price: '₹79',  image: null },
      { name: 'Herb Fries',            price: '₹79',  image: null },
    ],
  },
  {
    id: 'loaded-fries',
    label: 'LOADED FRIES',
    items: [
      { name: 'Cheese Loaded Fries',   price: '₹119', image: REF + 'loaded-fries.png', badge: 'POPULAR' },
      { name: 'Schezwan Loaded Fries', price: '₹129', image: null },
      { name: 'Paneer Loaded Fries',   price: '₹139', image: null },
      { name: 'Mexican Loaded Fries',  price: '₹149', image: null },
    ],
  },
  {
    id: 'seasoned-fries',
    label: 'SEASONED FRIES',
    items: [
      { name: 'Peri Peri Fries',       price: '₹99',  image: REF + 'peri-peri-fries.png', badge: 'HOT' },
      { name: 'Chilli Garlic Fries',   price: '₹99',  image: null },
      { name: 'Tandoori Fries',        price: '₹99',  image: null },
      { name: 'Cheesy Spice Fries',    price: '₹109', image: null },
    ],
  },
]

const FILTER_LABELS = [
  { label: 'CLASSIC MAGGI',  id: 'classic-maggi'  },
  { label: 'CHEESY MAGGI',   id: 'cheesy-maggi'   },
  { label: 'SPICY MAGGI',    id: 'spicy-maggi'    },
  { label: 'CLASSIC FRIES',  id: 'classic-fries'  },
  { label: 'LOADED FRIES',   id: 'loaded-fries'   },
  { label: 'SEASONED FRIES', id: 'seasoned-fries' },
]

export default function Menu() {
  const [active, setActive] = useState(null)
  const { add, items } = useCart()
  const [added, setAdded] = useState({})

  const handleAdd = (item) => {
    add({
      id: toSlug(item.name),
      name: item.name,
      price: toPriceInt(item.price),
      image: item.image,
      badge: item.badge || null,
    })
    setAdded(a => ({ ...a, [toSlug(item.name)]: true }))
    setTimeout(() => setAdded(a => ({ ...a, [toSlug(item.name)]: false })), 1200)
  }

  const cartCount = id => items.find(i => i.id === id)?.qty || 0

  const scrollTo = (id) => {
    setActive(id)
    const el = document.getElementById('menu-' + id)
    if (el) {
      const offset = 80
      const top = el.getBoundingClientRect().top + window.scrollY - offset
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  return (
    <main className="menu-page">

      {/* Hero */}
      <div className="menu-hero">
        <span className="menu-hero__kicker">OUR MENU</span>
        <h1 className="menu-hero__title">TWIRLED. LOADED. SERVED.</h1>
      </div>

      {/* Photo strip */}
      <div className="menu-strip">
        <div className="menu-strip__inner">
          <img src={REF + 'maggi-fries.png'} alt="Nitebite food — Maggi and fries" loading="eager" />
        </div>
      </div>

      {/* Filter pills */}
      <nav className="menu-filters" aria-label="Menu categories">
        <div className="menu-filters__track">
          {FILTER_LABELS.map(f => (
            <button
              key={f.id}
              className={'menu-filter-pill' + (active === f.id ? ' is-active' : '')}
              onClick={() => scrollTo(f.id)}
              type="button"
            >
              {f.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Category sections */}
      {CATEGORIES.map(cat => (
        <section
          key={cat.id}
          id={'menu-' + cat.id}
          className="menu-category"
          aria-label={cat.label}
        >
          <h2 className="menu-category__heading">{cat.label}</h2>
          <div className="menu-category__grid">
            {cat.items.map(item => {
              const slug = toSlug(item.name)
              const qty = cartCount(slug)
              return (
                <div key={item.name} className="menu-card-wrap">
                  <ProductCard
                    name={item.name.toUpperCase()}
                    price={item.price}
                    image={item.image}
                    badge={item.badge}
                  />
                  <button
                    type="button"
                    className={`menu-add-btn${added[slug] ? ' menu-add-btn--added' : ''}`}
                    onClick={() => handleAdd(item)}
                    aria-label={`Add ${item.name} to cart`}
                  >
                    {added[slug] ? '✓ ADDED' : qty > 0 ? `IN CART (${qty})` : '+ ADD'}
                  </button>
                </div>
              )
            })}
          </div>
        </section>
      ))}

      <p className="menu-disclaimer">
        Prices shown are illustrative. Confirm current prices when ordering.
      </p>
    </main>
  )
}
