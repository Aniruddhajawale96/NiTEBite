import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/typography/index.css'
import './styles/site.css'
import { ActionButton, RoundArrowButton, NavigationLink, Sticker, ProductCard, PhotoStack, PhotoTile } from './components/ui/ReferenceComponents'
import { CartProvider, useCart } from './context/CartContext'
import Home from './pages/Home'
import OurStory from './pages/OurStory'
import FAQPage from './pages/FAQ'
import Instructions from './pages/Instructions'
import Menu from './pages/Menu'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Contact from './pages/Contact'
import Events from './pages/Events'
import Terms from './pages/Terms'
import Privacy from './pages/Privacy'
import NotFound from './pages/NotFound'

const A = '/assets/'
const routes = [ ['HOME','/'], ['MENU','/menu'], ['OUR STORY','/our-story'], ['EVENTS','/events'], ['CONTACT','/contact'] ]

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { count } = useCart()
  return <header className="header">
    <nav className={'header-nav' + (menuOpen ? ' is-open' : '')} aria-label="Main navigation">
      {routes.map(([label, href]) => <NavigationLink href={href} key={href}>{label}</NavigationLink>)}
    </nav>
    <a href="/" className="header-logo" aria-label="Nitebite home"><img src={A+'nitebite-logo-transparent.png'} alt="Nitebite" /></a>
    <div className="header-actions">
      <a href="/cart" className="header-cart" aria-label={`Cart${count ? ` — ${count} items` : ''}`}>
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M3 6h18M16 10a4 4 0 01-8 0" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
        {count > 0 && <span className="header-cart__badge">{count}</span>}
      </a>
      <ActionButton className="header-cta" href="/menu">VIEW MENU</ActionButton>
    </div>
    <button className="menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen}>{menuOpen ? '×' : '☰'}</button>
  </header>
}

const colors = [
  ['CREAM', '#FAF3E6', 'RGB(250, 243, 230)', 'Page and section background'],
  ['CANVAS', '#F7F2E6', 'RGB(247, 242, 230)', 'Alternate page background'],
  ['CARD', '#EDE6D7', 'RGB(237, 230, 215)', 'Product and info cards'],
  ['RED', '#DA0711', 'RGB(218, 7, 17)', 'Brand: buttons, prices, stickers and logo'],
  ['INK', '#000000', 'RGB(0, 0, 0)', 'Headlines and primary text'],
  ['TEXT MUTED', '#666666', '#666666', 'Supporting body copy'],
  ['MUSTARD', '#FFCA3A', '#FFCA3A', 'Kickers above headlines only'],
  ['WHITE', '#FFFFFF', 'RGB(255, 255, 255)', 'Text on red and on photos'],
]
const types = [
  ['TEXT/HERO','H1 · home hero','TWIRLED. TOSSED. SERVED.','nb-hero'],
  ['STORY/HERO','H1 · inner page titles','OUR STORY','nb-story-hero'],
  ['TEXT/SECTION DISPLAY','H2 · big section openers','BESTSELLERS','nb-section-display'],
  ['MENU/DISPLAY','H2 · menu headings','SMASHED. STACKED.','nb-menu-display'],
  ['TEXT/SECTION HEADING','H2 · section and menu category titles','CLASSIC MAGGI','nb-section-heading'],
  ['TEXT/BANNER LABEL','H2 on red or photo banners','PEOPLE TOGETHER','nb-banner-label','banner'],
  ['STORY/KICKER','Kicker above titles','OUR MENU','nb-story-kicker','dark'],
  ['TEXT/SECTION LABEL','Small headings, footer titles','QUICK LINKS','nb-section-label'],
  ['TEXT/CARD TITLE','Product names on cards','The Nitebite','nb-card-title'],
  ['TEXT/CARD PRICE','Prices on cards','$8.90','nb-card-price'],
  ['MENU/PILL','Filter pills and tags','SPICY MAGGI','nb-menu-pill'],
  ['STORY/BODY','Centered intro copy','Hot Maggi, crispy fries, bold flavors. No shortcuts.','nb-story-body'],
  ['TEXT/BODY LEFT','Left-aligned body copy','Every bowl is cooked hot, tossed fresh and loaded with flavor.','nb-body-left'],
  ['TEXT/BODY STRONG LEFT','Emphasized body copy','Open daily 11am to midnight.','nb-body-strong-left'],
  ['TEXT/BUTTON DARK','Button labels on light buttons','ORDER NOW','nb-button-dark'],
]
const questions = [
 ['Do you take reservations?', 'We are walk-in for small groups. For 10 or more, book the long table on our Events page and we will hold it for you.'],
 ['Can I order delivery or pickup?', 'Yes. Tap Order Now to choose a delivery service, or call ahead and pick it up at the counter.'],
 ['Do you have vegetarian options?', 'Please contact us for current vegetarian options.'],
 ['What about allergies and gluten?', 'Tell us about allergies when you order. Our kitchen is shared, so we cannot guarantee zero cross-contact.'],
 ['Is there parking nearby?', 'Please contact us for information about parking nearby.'],
 ['Which payments do you accept?', 'Please contact us for current payment options.'],
 ['Do you cater events and offices?', 'Send a request from the Events page with your date and headcount.'],
 ['Are you open on holidays?', 'Please contact us for current holiday hours.'],
]

function FAQ() {
  const [open, setOpen] = useState(0)
  return <div className="faq-list">{questions.map(([q,a],i)=><div className="faq-item" key={q}>
    <button className="faq-question" aria-expanded={open===i} aria-controls={'answer-'+i} onClick={()=>setOpen(open===i ? -1 : i)}>{q}<span className={'faq-icon'+(open===i ? ' active':'')}>{open===i ? '×' : '+'}</span></button>
    <div id={'answer-'+i} hidden={open!==i} className="faq-answer">{a}</div>
  </div>)}</div>
}
function ColorSection(){return <section className="block"><h2>COLORS</h2><p className="section-subtitle">Cream is the page, red is the brand, ink does the talking. Mustard is only for kickers.</p><div className="colors-grid">{colors.map(([name,hex,value,desc])=><div className="color-card" key={name}><div className="swatch" style={{background:hex}}></div><strong>{name}</strong><span className="color-value">{value}</span><p>{desc}</p></div>)}</div></section>}
function TypeSection(){return <section className="block"><h2>TYPE</h2><p className="section-subtitle">Bowlby One SC shouts, Oswald explains. Headlines are always uppercase.</p><div className="type-table">{types.map(([name,usage,example,cls,variant])=><div className={'type-row '+(variant||'')} key={name}><div className="type-description"><span>{name}</span><p>{usage}</p></div><div className={'type-sample '+cls}>{example}</div></div>)}</div></section>}
function DemoCard({title,children,description,extra=''}){return <div className={'demo-card '+extra}><h3>{title}</h3>{description && <p>{description}</p>}{children}</div>}
const reference = A + 'reference/'
const examplePhotos = [
  { src: reference + 'friends-sharing.png', alt: 'Friends sharing a meal at a table', caption: 'GOOD FOOD, GOOD COMPANY' },
  { src: reference + 'maggi-fries.png', alt: 'A close-up of loaded Maggi and fries', caption: 'MADE TO BE SHARED' },
  { src: reference + 'loaded-fries.png', alt: 'A tray of loaded fries', caption: 'BIG FLAVOUR ENERGY' },
]
function ComponentSection(){return <section className="block components"><h2>COMPONENTS</h2><p className="section-subtitle">Reusable building blocks inspired by the reference. Try the buttons and photo stack below.</p>
<div className="component-grid">
  <DemoCard title="BRAND BUTTON" description="Red pill CTA for the main action."><div className="demo-surface demo-center"><ActionButton href="/menu">ORDER NOW</ActionButton></div></DemoCard>
  <DemoCard title="ARROW BUTTON" description="Outlined pill for a secondary action."><div className="demo-surface demo-center"><ActionButton href="/menu" variant="outline">VIEW FULL MENU</ActionButton></div></DemoCard>
  <DemoCard title="HERO BUTTONS" description="High-contrast pills for hero sections."><div className="demo-surface demo-center demo-wrap"><ActionButton href="/menu" variant="hero">ORDER NOW</ActionButton><ActionButton href="/menu" variant="hero-outline">EXPLORE</ActionButton></div></DemoCard>
  <DemoCard title="LINKS & ARROWS" description="Navigation links and a compact circular action."><div className="demo-surface demo-center demo-wrap"><NavigationLink href="/menu">MENU</NavigationLink><ActionButton href="/our-story" variant="underlined">OUR STORY</ActionButton><RoundArrowButton href="/menu" label="View menu" /></div></DemoCard>
</div>
<DemoCard title="STICKERS" description="The generated Nitebite badges: NEW, #1 and HOT. Hover to see the interaction." extra="sticker-card"><div className="sticker-showcase"><Sticker kind="new"/><Sticker kind="numberOne"/><Sticker kind="hot"/></div></DemoCard>
<DemoCard title="PRODUCT CARDS" description="Reusable cards with optional badges, images and prices. Prices shown here are examples." extra="wide-demo"><div className="product-showcase">
  <ProductCard name="CLASSIC MASALA MAGGI" price="₹99" image={reference+'classic-masala-maggi.png'} badge="POPULAR"/>
  <ProductCard name="CHEESE MAGGI" price="₹129" image={reference+'cheese-maggi.png'} badge="NEW"/>
  <ProductCard name="LOADED FRIES" price="₹149" image={reference+'loaded-fries.png'}/>
  <ProductCard name="PERI PERI FRIES" price="₹119" image={reference+'peri-peri-fries.png'} badge="HOT"/>
</div></DemoCard>
<div className="component-feature-grid">
  <DemoCard title="PHOTO STACK" description="Layered Polaroids with clickable photo controls."><div className="photo-stack-showcase"><PhotoStack photos={examplePhotos}/></div></DemoCard>
  <div className="feature-column"><DemoCard title="PHOTO TILES" description="Rounded editorial images for stories and banners."><div className="tile-showcase"><PhotoTile image={reference+'friends-sharing.png'} alt="Friends enjoying a meal" label="GOOD TIMES"/><PhotoTile image={reference+'maggi-fries.png'} alt="Maggi and fries" label="BIG FLAVOUR"/></div></DemoCard>
  <DemoCard title="SECTION HEADING" description="Kicker plus uppercase title for new sections."><div className="demo-surface section-demo"><span>01</span><h4>OUR<br/>BESTSELLERS</h4></div></DemoCard></div>
</div>
<DemoCard title="FAQ" description="Accordion list for questions." extra="faq-card"><div className="faq-surface"><FAQ/></div></DemoCard>
</section>}
function Guide(){return <section className="block guide"><p className="eyebrow">FRONTEND / START HERE</p><h2>BUILD MORE. STAY LOUD.</h2><p>Nitebite includes reusable styles, components and room for an editable menu. Use this page as the visual reference while building the rest of the site.</p><div className="guide-grid"><div><strong>01 / BUILD A NEW PAGE</strong><h3>DESIGN SYSTEM</h3><p>Reuse the existing header, footer, colors, typography and components. Include desktop, tablet and phone layouts.</p></div><div><strong>02 / CHANGE THE MENU</strong><h3>MENU / CONTENT</h3><p>Add menu items using names, prices, categories, descriptions, images and allergen information.</p></div><div><strong>03 / CHECK BEFORE LAUNCH</strong><h3>QA / PUBLISH</h3><p>Review responsive layouts, links, images, alt text, headings and accessible tap targets.</p></div></div></section>}
function Footer(){return <footer className="footer"><div className="footer-grid"><div><strong>● &nbsp; NITEBITE</strong><p>Made to be shared.</p></div><div><strong>QUICK LINKS</strong>{routes.map(([label,href])=><a href={href} key={href}>{label}</a>)}<a href="/faq">FAQ</a></div><div><strong>SOCIAL</strong><p>INSTAGRAM<br/>TIKTOK<br/>YOUTUBE<br/>FACEBOOK</p></div><div><strong>COMPANY</strong><a href="/privacy">PRIVACY</a><a href="/terms">TERMS</a><a href="/instructions">INSTRUCTIONS</a><a href="/design-system">DESIGN SYSTEM</a></div><div><strong>JOIN THE NITEBITE CREW</strong><p>Get exclusive drops, events and more.</p><small>Newsletter signup coming soon.</small></div></div><img className="footer-wordmark" src={A+'nitebite-logo-transparent.png'} alt="Nitebite"/></footer>}
function DesignSystem(){return <><main><div className="intro"><span>BRAND KIT</span><h1>DESIGN SYSTEM</h1><p>Every color, type style and component in Nitebite. A shared visual reference to keep every new page loud, red and on brand.</p></div><ColorSection/><TypeSection/><ComponentSection/><Guide/></main></>}
const pageTitles={'/':'HOME','/menu':'MENU','/our-story':'OUR STORY','/events':'EVENTS','/contact':'CONTACT','/terms':'TERMS','/privacy':'PRIVACY','/faq':'FAQ','/instructions':'INSTRUCTIONS','/404':'404'}
function PendingPage({path}){const title=pageTitles[path]||'PAGE NOT FOUND';return <main className="pending"><span>COMING SOON</span><h1>{title}</h1><p>This page has not been built yet. Its reference has been collected for a future pass.</p><a className="pill outline" href="/design-system">VIEW DESIGN SYSTEM <span>→</span></a></main>}
function App(){let path=window.location.pathname.replace(/\/$/,'')||'/';const isMenu=path==='/menu'||path.startsWith('/menu/');return <><Header/>{path==='/'?<Home/>:path==='/design-system'?<DesignSystem/>:path==='/our-story'?<OurStory/>:path==='/faq'?<FAQPage/>:path==='/instructions'?<Instructions/>:isMenu?<Menu/>:path==='/cart'?<Cart/>:path==='/checkout'?<Checkout/>:path==='/contact'?<Contact/>:path==='/events'?<Events/>:path==='/terms'?<Terms/>:path==='/privacy'?<Privacy/>:<NotFound/>}<Footer/></>}

createRoot(document.getElementById('root')).render(<CartProvider><App/></CartProvider>)
