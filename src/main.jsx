import React, { useEffect, useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Check,
  ChevronDown,
  ChevronUp,
  CircleHelp,
  Clock3,
  Cookie,
  CreditCard,
  Heart,
  Camera,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Minus,
  Package,
  Phone,
  Plus,
  Search,
  Send,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  SlidersHorizontal,
  Trash2,
  UserRound,
  X,
} from 'lucide-react'
import './styles.css'

const PLACEHOLDER = '[Add details here]'

// Add future flavours to this single source of truth. The UI, detail view and cart
// will automatically pick up the new product.
const PRODUCTS = [
  {
    id: 'current-cookie-box',
    name: '[Add product name]',
    shortName: 'Cookie box',
    category: 'Cookies',
    price: 110,
    pack: '6 cookies',
    description: 'A freshly baked cookie pack for the exact moment a craving calls.',
    longDescription: "A NutriCrust cookie pack made for the everyday moments that deserve something special. [Add the verified flavour, texture and product story here before launch.]", 
    image: '/images/plain-cookie-stack.jpg',
    lifestyleImage: '/images/plain-cookie-lifestyle.jpg',
    alt: 'Stack of golden cookies on a dark plate',
    badge: 'The signature',
    availability: 'Available now',
  },
]

const navItems = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
]

const faqItems = [
  ['How do I place an order?', 'Browse the Shop, select your pack, add it to cart, and continue to checkout. [Add order confirmation and service-area details here.]'],
  ['What products are currently available?', 'Our current listed product is [Add product name] — 6 cookies for ₹110. [Add new flavour information as the menu grows.]'],
  ['What are the ingredients?', 'Our current cookies use sugar and butter. [Add the complete, product-specific ingredient list here.]'],
  ['How should I store my cookies?', '[Add storage instructions here, including whether the pack should be kept sealed and away from heat.]'],
  ['What is the shelf life?', '[Add shelf-life information here. This should be confirmed for each product before publishing.]'],
  ['Where do you deliver and how long does it take?', '[Add delivery locations, delivery timelines and shipping charges here.]'],
  ['Do you accept bulk orders?', '[Add minimum quantity, lead time and bulk-order contact details here.]'],
  ['Can I request a custom order?', '[Add customisation availability, lead time and enquiry instructions here.]'],
  ['What payment methods do you accept?', '[Add payment methods here. A payment gateway can be connected at checkout.]'],
  ['Can I cancel or get a refund?', '[Add cancellation, return and refund policy details here. Link to the final Refund Policy when ready.]'],
]

function formatPrice(amount) {
  return `₹${amount.toLocaleString('en-IN')}`
}

function getStoredCart() {
  try {
    return JSON.parse(localStorage.getItem('nutricrust-cart') || '[]')
  } catch {
    return []
  }
}

function App() {
  const [path, setPath] = useState(window.location.pathname || '/')
  const [cart, setCart] = useState(getStoredCart)
  const [wishlist, setWishlist] = useState([])
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [quickView, setQuickView] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem('nutricrust-cart', JSON.stringify(cart))
  }, [cart])

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname || '/')
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
    const meta = document.querySelector('meta[name="description"]')
    const pageMeta = getPageMeta(path)
    document.title = pageMeta.title
    if (meta) meta.setAttribute('content', pageMeta.description)
  }, [path])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const navigate = (to) => {
    if (to === path) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      setMobileMenuOpen(false)
      return
    }
    window.history.pushState({}, '', to)
    setPath(to)
    setMobileMenuOpen(false)
  }

  const showToast = (message, kind = 'success') => setToast({ message, kind })

  const addToCart = (product, quantity = 1) => {
    setCart((current) => {
      const existing = current.find((item) => item.id === product.id)
      if (existing) {
        return current.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + quantity } : item)
      }
      return [...current, { ...product, quantity }]
    })
    showToast(`${product.shortName} added to your cart.`)
  }

  const updateQuantity = (id, quantity) => {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.id !== id))
      return
    }
    setCart((current) => current.map((item) => item.id === id ? { ...item, quantity } : item))
  }

  const removeFromCart = (id) => {
    const removed = cart.find((item) => item.id === id)
    setCart((current) => current.filter((item) => item.id !== id))
    if (removed) showToast(`${removed.shortName} removed from your cart.`, 'neutral')
  }

  const toggleWishlist = (id) => {
    setWishlist((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id])
    showToast(wishlist.includes(id) ? 'Removed from wishlist.' : 'Saved to your wishlist.', 'neutral')
  }

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const detailMatch = path.match(/^\/product\/([^/]+)/)
  const product = detailMatch ? PRODUCTS.find((item) => item.id === detailMatch[1]) : null

  let page
  if (path === '/') page = <Home navigate={navigate} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} openQuickView={setQuickView} />
  else if (path === '/shop') page = <Shop navigate={navigate} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} openQuickView={setQuickView} />
  else if (detailMatch) page = <ProductPage product={product} navigate={navigate} addToCart={addToCart} openQuickView={setQuickView} wishlist={wishlist} toggleWishlist={toggleWishlist} />
  else if (path === '/about') page = <About navigate={navigate} />
  else if (path === '/contact') page = <Contact showToast={showToast} />
  else if (path === '/cart') page = <Cart cart={cart} cartSubtotal={cartSubtotal} navigate={navigate} updateQuantity={updateQuantity} removeFromCart={removeFromCart} showToast={showToast} />
  else if (path === '/checkout') page = <Checkout cart={cart} cartSubtotal={cartSubtotal} navigate={navigate} showToast={showToast} />
  else if (path === '/faq') page = <FAQ />
  else if (['/privacy-policy', '/terms', '/shipping-policy', '/refund-policy'].includes(path)) page = <PolicyPage path={path} />
  else page = <NotFound navigate={navigate} />

  return (
    <div className="app-shell">
      <div className="announcement-bar">
        <span className="announcement-dot" />
        <span>Current bake: <strong>6 cookies · ₹110</strong></span>
        <button onClick={() => navigate('/shop')}>Shop the drop <ArrowUpRight size={13} /></button>
      </div>
      <Header path={path} navigate={navigate} cartCount={cartCount} wishlistCount={wishlist.length} mobileMenuOpen={mobileMenuOpen} setMobileMenuOpen={setMobileMenuOpen} showToast={showToast} />
      <main>{page}</main>
      <Footer navigate={navigate} />
      {quickView && <QuickView product={quickView} close={() => setQuickView(null)} addToCart={addToCart} navigate={navigate} />}
      {toast && <div className={`toast toast-${toast.kind}`}><span className="toast-icon">{toast.kind === 'success' ? <Check size={16} /> : <Heart size={15} />}</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Dismiss"><X size={15} /></button></div>}
    </div>
  )
}

function getPageMeta(path) {
  if (path === '/') return { title: 'NutriCrust Foods | Premium Cookies & Baked Snacks', description: "Discover NutriCrust Foods — delicious freshly baked cookies made for your cravings. Explore our range and order your favourites online." }
  if (path === '/shop') return { title: 'Shop Cookies | NutriCrust Foods', description: 'Explore the NutriCrust cookie catalogue and find your next favourite bake.' }
  if (path === '/about') return { title: 'Our Story | NutriCrust Foods', description: 'Meet the idea and philosophy behind NutriCrust Foods.' }
  if (path === '/contact') return { title: 'Contact | NutriCrust Foods', description: 'Get in touch with NutriCrust Foods.' }
  if (path === '/faq') return { title: 'FAQ | NutriCrust Foods', description: 'Find answers to common NutriCrust Foods questions.' }
  if (path === '/cart') return { title: 'Your Cart | NutriCrust Foods', description: 'Review your NutriCrust order.' }
  if (path === '/checkout') return { title: 'Checkout | NutriCrust Foods', description: 'Complete your NutriCrust order.' }
  return { title: 'NutriCrust Foods', description: 'Premium cookies and baked snacks made for your cravings.' }
}

function Header({ path, navigate, cartCount, wishlistCount, mobileMenuOpen, setMobileMenuOpen, showToast }) {
  const nav = (to) => (event) => { event.preventDefault(); navigate(to) }
  return (
    <header className="site-header">
      <div className="header-inner">
        <button className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}>
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <a className="brand-lockup" href="/" onClick={nav('/')} aria-label="NutriCrust Foods home">
          <span className="brand-mark"><Cookie size={18} strokeWidth={2.5} /></span>
          <span className="brand-name">Nutri<span>Crust</span></span>
        </a>
        <nav className={`main-nav ${mobileMenuOpen ? 'nav-open' : ''}`} aria-label="Main navigation">
          {navItems.map((item) => <a href={item.to} key={item.to} onClick={nav(item.to)} className={path === item.to || (item.to === '/shop' && path.startsWith('/product/')) ? 'active' : ''}>{item.label}</a>)}
          <div className="mobile-nav-divider" />
          <a className="mobile-only-nav" href="/faq" onClick={nav('/faq')}>FAQ</a>
        </nav>
        <div className="header-actions">
          <button className="header-icon-btn search-header" aria-label="Search products" onClick={() => navigate('/shop')}><Search size={19} /><span>Search</span></button>
          <button className="header-icon-btn account-header" aria-label="Account" onClick={() => showToast('Account area is an editable placeholder.', 'neutral')}><UserRound size={19} /><span>Account</span></button>
          <button className="header-icon-btn wishlist-header" aria-label="Wishlist" onClick={() => { navigate('/shop'); showToast(wishlistCount ? `${wishlistCount} saved item${wishlistCount > 1 ? 's' : ''} in your wishlist.` : 'Your wishlist is ready for favourites.', 'neutral') }}><Heart size={19} /><span>Wishlist</span>{wishlistCount > 0 && <b>{wishlistCount}</b>}</button>
          <button className="cart-trigger" aria-label={`Cart with ${cartCount} items`} onClick={() => navigate('/cart')}><ShoppingBag size={19} /><span>Cart</span>{cartCount > 0 && <b>{cartCount}</b>}</button>
        </div>
      </div>
    </header>
  )
}

function Home({ navigate, addToCart, wishlist, toggleWishlist, openQuickView }) {
  return (
    <>
      <section className="hero section-shell">
        <div className="hero-copy">
          <div className="eyebrow"><span>01</span> A little joy, freshly baked</div>
          <h1>Baked to <em>Crave.</em><br />Made to Remember.</h1>
          <p className="hero-subcopy">Freshly baked cookies crafted for those moments when ordinary snacks just won't do.</p>
          <div className="hero-actions">
            <button className="button button-dark" onClick={() => navigate('/shop')}>Shop Cookies <ArrowRight size={17} /></button>
            <button className="button button-quiet" onClick={() => navigate('/about')}>Explore NutriCrust <ArrowUpRight size={16} /></button>
          </div>
          <div className="hero-footnote"><span className="mini-stamp"><Sparkles size={14} /></span><span>Good mood, one cookie away.</span><span className="footnote-line" /></div>
        </div>
        <div className="hero-visual">
          <div className="hero-image-wrap"><img src="/images/plain-cookie-hero.jpg" alt="Golden cookies on a warm cream table" /></div>
          <div className="hero-stamp"><span>THE</span><strong>CRAVE</strong><span>IS REAL</span></div>
          <div className="hero-price-tag"><strong>6</strong><span>cookies</span><small>₹110 / pack</small></div>
          <span className="hero-vertical-label">NUTRICRUST / 001</span>
        </div>
      </section>

      <div className="ticker"><div className="ticker-track"><span>Freshly baked</span><i>✳</i><span>Made for cravings</span><i>✳</i><span>Quality ingredients</span><i>✳</i><span>Made with passion</span><i>✳</i><span>Freshly baked</span><i>✳</i><span>Made for cravings</span><i>✳</i></div></div>

      <section className="section-shell section-block featured-section">
        <SectionHeading eyebrow="The good stuff" title="Featured Cookies" description="One signature bake, made to turn an everyday pause into something worth remembering." action={<button className="text-link" onClick={() => navigate('/shop')}>View all cookies <ArrowUpRight size={16} /></button>} />
        <div className="featured-layout">
          <ProductCard product={PRODUCTS[0]} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} openQuickView={openQuickView} />
          <div className="featured-note">
            <div className="note-top"><span className="line-label">The signature</span><span>01 / 01</span></div>
            <h3>Not too much.<br /><em>Just enough.</em></h3>
            <p>That golden edge, that soft centre. The kind of cookie you remember before the last crumb is gone.</p>
            <button className="round-arrow" onClick={() => navigate('/product/current-cookie-box')} aria-label="View [Add product name]"><ArrowRight size={20} /></button>
          </div>
        </div>
      </section>

      <section className="why-section section-block">
        <div className="section-shell">
          <SectionHeading eyebrow="Why the fuss?" title="Made for the in-between moments." description="Because a little treat can change the texture of an entire day." />
          <div className="benefit-grid">
            <Benefit icon={<Clock3 size={21} />} number="01" title="Freshly Baked" text="Baked with care for that just-right cookie moment." />
            <Benefit icon={<Sparkles size={21} />} number="02" title="Made for Cravings" text="A comforting answer to the snack thought you cannot shake." />
            <Benefit icon={<BadgeCheck size={21} />} number="03" title="Quality Ingredients" text="Thoughtfully made with ingredients we are proud to put in the mix." />
            <Benefit icon={<Heart size={21} />} number="04" title="Made with Passion" text="Small details, big feeling — that is the NutriCrust way." />
          </div>
        </div>
      </section>

      <section className="story-preview section-shell section-block">
        <div className="story-copy">
          <div className="eyebrow"><span>02</span> Our story</div>
          <h2>More Than Just<br /><em>a Cookie.</em></h2>
          <p>NutriCrust began with a simple feeling: the everyday cookie could be more. More delicious. More memorable. More like a tiny ritual worth looking forward to.</p>
          <p className="muted-copy">We are building a baked-snack brand around good ingredients, good energy and the kind of cravings that bring people together.</p>
          <button className="button button-outline" onClick={() => navigate('/about')}>Our Story <ArrowUpRight size={16} /></button>
        </div>
        <div className="story-aside"><div className="story-number">02<span>/</span>05</div><div className="story-rule" /><p>The best things in life leave a little something behind. Usually crumbs.</p></div>
      </section>

      <section className="showcase-section section-block">
        <div className="section-shell">
          <div className="showcase-heading"><div><div className="eyebrow"><span>03</span> Close-up craving</div><h2>The texture<br /><em>speaks for itself.</em></h2></div><p>Go on. Take a closer look.</p></div>
          <div className="showcase-image"><img src="/images/plain-cookie-lifestyle.jpg" alt="NutriCrust-style cookie moment with cookies, milk and linen" /><div className="showcase-caption"><span>Pause. Unwrap. Enjoy.</span><span>Scroll for a closer look <ArrowDownMark /></span></div></div>
        </div>
      </section>

      <section className="process-section section-shell section-block">
        <SectionHeading eyebrow="From us to you" title="How It Works" description="Three easy steps between you and a better snack break." />
        <div className="process-grid">
          <ProcessStep number="01" title="Choose Your Craving" text="Find the bake that sounds like your kind of moment." />
          <ProcessStep number="02" title="Place Your Order" text="Add it to cart and share the details we need to reach you." />
          <ProcessStep number="03" title="Get Your NutriCrust" text="The good part: opening your door to a box of cookie joy." />
        </div>
      </section>

      <section className="social-section section-block">
        <div className="section-shell">
          <div className="social-heading"><div><div className="eyebrow"><span>04</span> On the gram</div><h2>Life Tastes Better<br /><em>with NutriCrust.</em></h2></div><span className="social-handle">[Instagram handle] <ArrowUpRight size={15} /></span></div>
          <div className="social-grid">
            <SocialTile image="/images/plain-cookie-stack.jpg" alt="Close-up cookie texture" label="Add image caption" />
            <SocialTile className="social-placeholder terracotta" label="Replaceable image placeholder" />
            <SocialTile className="social-placeholder chocolate" label="Replaceable image placeholder" />
            <SocialTile image="/images/plain-cookie-lifestyle.jpg" alt="Cookies and milk on a table" label="Add image caption" />
            <SocialTile className="social-placeholder butter" label="Replaceable image placeholder" />
            <SocialTile className="social-placeholder olive" label="Replaceable image placeholder" />
          </div>
        </div>
      </section>

      <section className="reviews-section section-shell section-block">
        <div className="reviews-intro"><div className="eyebrow"><span>05</span> Love notes</div><h2>Good words,<br /><em>coming soon.</em></h2><p>We are saving a seat for the people who make the crumbs worth it.</p></div>
        <div className="reviews-placeholder-grid"><ReviewPlaceholder index="01" /><ReviewPlaceholder index="02" /><ReviewPlaceholder index="03" /></div>
      </section>

      <Newsletter />
    </>
  )
}

function SectionHeading({ eyebrow, title, description, action }) {
  return <div className="section-heading"><div><div className="eyebrow"><span>✳</span> {eyebrow}</div><h2>{title}</h2></div><div className="heading-side"><p>{description}</p>{action}</div></div>
}

function ProductCard({ product, addToCart, wishlist, toggleWishlist, openQuickView }) {
  const saved = wishlist.includes(product.id)
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.alt} />
        <span className="product-badge">{product.badge}</span>
        <button className={`wishlist-button ${saved ? 'saved' : ''}`} onClick={() => toggleWishlist(product.id)} aria-label={saved ? 'Remove from wishlist' : 'Add to wishlist'}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></button>
        <button className="quick-view-button" onClick={() => openQuickView(product)}>Quick view <ArrowUpRight size={14} /></button>
      </div>
      <div className="product-card-content">
        <div className="product-title-row"><div><p className="product-category">{product.category}</p><h3>{product.name}</h3></div><span className="product-price">{formatPrice(product.price)}</span></div>
        <p className="product-description">{product.description}</p>
        <div className="product-footer"><span className="pack-size">{product.pack}</span><button className="add-button" onClick={() => addToCart(product)}><Plus size={16} /> Add to cart</button></div>
      </div>
    </article>
  )
}

function Benefit({ icon, number, title, text }) {
  return <article className="benefit-card"><div className="benefit-icon">{icon}</div><span className="benefit-number">{number}</span><h3>{title}</h3><p>{text}</p></article>
}

function ProcessStep({ number, title, text }) {
  return <article className="process-step"><span className="process-number">{number}</span><div className="process-icon"><ArrowUpRight size={18} /></div><h3>{title}</h3><p>{text}</p></article>
}

function SocialTile({ image, alt, label, className = '' }) {
  return <div className={`social-tile ${className}`}>{image && <img src={image} alt={alt} />}{!image && <span className="image-placeholder-mark"><span>+</span>{label}</span>}{image && <span className="social-tile-caption">{label}</span>}</div>
}

function ReviewPlaceholder({ index }) {
  return <article className="review-placeholder"><div className="review-stars">☆ ☆ ☆ ☆ ☆</div><p>“Add a customer note here.”</p><div className="review-byline"><span>{index}</span><span>Customer name placeholder</span></div></article>
}

function Newsletter() {
  const [email, setEmail] = useState('')
  const [joined, setJoined] = useState(false)
  const submit = (event) => { event.preventDefault(); if (email.trim()) setJoined(true) }
  return <section className="newsletter-section"><div className="newsletter-orbit orbit-one" /><div className="newsletter-orbit orbit-two" /><div className="section-shell newsletter-inner"><div><div className="eyebrow"><span>✳</span> Stay close</div><h2>Stay in the<br /><em>Crumb Loop.</em></h2></div><div className="newsletter-form-wrap"><p>Get first dibs on new flavours, special drops, offers and everything NutriCrust.</p>{joined ? <div className="joined-message"><Check size={17} /> You're on the list. Watch this space.</div> : <form className="newsletter-form" onSubmit={submit}><label className="sr-only" htmlFor="newsletter-email">Email address</label><input id="newsletter-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your email address" /><button className="button button-dark" type="submit">Join the Crust Club <Send size={15} /></button></form>}<small>[Add newsletter privacy note or consent copy here.]</small></div></div></section>
}

function Shop({ navigate, addToCart, wishlist, toggleWishlist, openQuickView }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState('featured')
  const categories = ['All', 'Cookies']
  const filteredProducts = useMemo(() => {
    let list = PRODUCTS.filter((item) => category === 'All' || item.category === category).filter((item) => `${item.name} ${item.description}`.toLowerCase().includes(search.toLowerCase()))
    if (sort === 'price-low') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-high') list = [...list].sort((a, b) => b.price - a.price)
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [category, search, sort])
  return <>
    <PageIntro eyebrow="The menu" title="Shop the good stuff." description="Start with the signature. Add your future favourites as the NutriCrust menu grows." />
    <section className="section-shell shop-section section-block">
      <div className="shop-toolbar"><div className="shop-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search cookies" aria-label="Search cookies" />{search && <button onClick={() => setSearch('')} aria-label="Clear search"><X size={16} /></button>}</div><div className="sort-wrap"><SlidersHorizontal size={16} /><label htmlFor="sort-select">Sort by</label><select id="sort-select" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="name">Name</option></select><ChevronDown size={15} /></div></div>
      <div className="shop-content"><aside className="shop-sidebar"><div className="sidebar-label">Browse by</div><div className="category-list">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? 'active' : ''}>{item}<span>{item === 'All' ? PRODUCTS.length : PRODUCTS.filter((product) => product.category === item).length}</span></button>)}</div><div className="shop-note"><Cookie size={19} /><strong>A menu with room to grow.</strong><p>Product data is kept in one easy-to-edit place, ready for the next flavour.</p></div></aside><div className="shop-results"><div className="results-top"><span>{filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'}</span>{search && <span className="filter-result">Results for “{search}”</span>}</div>{filteredProducts.length ? <div className="product-grid">{filteredProducts.map((product) => <ProductCard key={product.id} product={product} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} openQuickView={openQuickView} />)}</div> : <div className="no-results"><Search size={25} /><h3>No crumbs found.</h3><p>Try another search or clear the filter.</p><button className="button button-outline" onClick={() => { setSearch(''); setCategory('All') }}>Reset shop</button></div>}<div className="catalog-placeholder"><span className="catalog-plus">+</span><div><strong>Next flavour slot</strong><p>Add another product to the catalogue whenever you are ready.</p></div></div></div></div>
    </section>
  </>
}

function PageIntro({ eyebrow, title, description }) {
  return <section className="page-intro section-shell"><div className="eyebrow"><span>✳</span> {eyebrow}</div><h1>{title}</h1><p>{description}</p></section>
}

function ProductPage({ product, navigate, addToCart, openQuickView, wishlist, toggleWishlist }) {
  const [quantity, setQuantity] = useState(1)
  const [activeImage, setActiveImage] = useState(product?.image || PRODUCTS[0].image)
  if (!product) return <NotFound navigate={navigate} />
  const increase = () => setQuantity((current) => current + 1)
  const decrease = () => setQuantity((current) => Math.max(1, current - 1))
  const add = () => addToCart(product, quantity)
  const buyNow = () => { add(); navigate('/checkout') }
  return <>
    <div className="breadcrumb section-shell"><button onClick={() => navigate('/shop')}>Shop</button><span>/</span><span>{product.name}</span></div>
    <section className="section-shell product-detail section-block">
      <div className="product-gallery"><div className="product-main-image"><img src={activeImage} alt={product.alt} /></div><div className="gallery-thumbs"><button className={activeImage === product.image ? 'active' : ''} onClick={() => setActiveImage(product.image)}><img src={product.image} alt="Cookie stack thumbnail" /></button><button className={activeImage === product.lifestyleImage ? 'active' : ''} onClick={() => setActiveImage(product.lifestyleImage)}><img src={product.lifestyleImage} alt="Cookie lifestyle thumbnail" /></button></div></div>
      <div className="product-detail-copy"><div className="eyebrow"><span>01</span> {product.badge}</div><h1>{product.name}</h1><p className="detail-lede">{product.description}</p><div className="detail-price-row"><strong>{formatPrice(product.price)}</strong><span>•</span><span>{product.pack}</span></div><div className="quantity-add-row"><div className="quantity-control"><button onClick={decrease} aria-label="Decrease quantity"><Minus size={16} /></button><span>{quantity}</span><button onClick={increase} aria-label="Increase quantity"><Plus size={16} /></button></div><button className="button button-dark add-detail-button" onClick={add}>Add to Cart <ShoppingBag size={17} /></button></div><button className="button button-outline buy-now-button" onClick={buyNow}>Buy Now <ArrowRight size={17} /></button><div className="detail-assurance"><span><ShieldCheck size={16} /> Checkout ready for gateway connection</span><span><Package size={16} /> Shipping details confirmed at checkout</span></div></div>
    </section>
    <section className="section-shell product-info-section section-block"><div className="product-description-block"><div className="eyebrow"><span>02</span> The details</div><h2>A good cookie has<br /><em>layers to discover.</em></h2><p>{product.longDescription}</p></div><div className="info-accordion-list"><InfoRow title="Ingredients" text="Our current cookies use sugar and butter. [Add the complete ingredient list here.]" /><InfoRow title="Allergens" text="[Add allergen information here after product review.]" /><InfoRow title="Nutrition" text="[Add verified nutrition information here. Do not publish until confirmed.]" /><InfoRow title="Storage instructions" text="[Add storage instructions here.]" /><InfoRow title="Shelf life" text="[Add verified shelf-life information here.]" /><InfoRow title="Shipping information" text="[Add service areas, timelines and shipping charges here.]" /></div></section>
    <section className="section-shell product-reviews section-block"><div><div className="eyebrow"><span>03</span> Reviews</div><h2>Worth talking<br /><em>about.</em></h2></div><div className="review-large-placeholder"><div className="review-stars">☆ ☆ ☆ ☆ ☆</div><h3>Customer reviews will live here.</h3><p>Keep this space open for verified customer feedback when it is available.</p><span>Review module placeholder</span></div></section>
    <section className="section-shell related-section section-block"><SectionHeading eyebrow="Keep exploring" title="Related cravings" description="Add related products here as the menu expands." /><div className="product-grid related-grid"><ProductCard product={product} addToCart={addToCart} wishlist={wishlist} toggleWishlist={toggleWishlist} openQuickView={openQuickView} /></div></section>
  </>
}

function InfoRow({ title, text }) {
  const [open, setOpen] = useState(false)
  return <div className={`info-row ${open ? 'open' : ''}`}><button onClick={() => setOpen(!open)}><span>{title}</span>{open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}</button>{open && <p>{text}</p>}</div>
}

function QuickView({ product, close, addToCart, navigate }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) close() }}><div className="quick-view-modal" role="dialog" aria-modal="true" aria-label="Quick view"><button className="modal-close" onClick={close} aria-label="Close quick view"><X size={19} /></button><div className="quick-view-image"><img src={product.image} alt={product.alt} /></div><div className="quick-view-copy"><div className="eyebrow"><span>Quick view</span></div><h2>{product.name}</h2><p>{product.description}</p><div className="quick-price"><strong>{formatPrice(product.price)}</strong><span>{product.pack}</span></div><button className="button button-dark" onClick={() => { addToCart(product); close() }}>Add to cart <Plus size={16} /></button><button className="modal-detail-link" onClick={() => { close(); navigate(`/product/${product.id}`) }}>View full product details <ArrowRight size={15} /></button></div></div></div>
}

function About({ navigate }) {
  return <>
    <PageIntro eyebrow="The NutriCrust story" title="The Story Behind NutriCrust." description="A modern cookie brand built around the simple pleasure of a really good baked snack." />
    <section className="section-shell about-opening section-block"><div className="about-opening-mark">NC<span>✳</span></div><div><div className="eyebrow"><span>01</span> Our beginning</div><h2>It started with<br /><em>a craving.</em></h2><p>NutriCrust is being built for the moments that ask for something warm, familiar and a little bit special. We are bringing a fresh point of view to the everyday cookie — one bake, one idea and one memorable bite at a time.</p><p className="muted-copy">[Add the specific origin story, founding date and team details here.]</p></div></section>
    <section className="about-band section-block"><div className="section-shell about-band-grid"><div><div className="eyebrow light"><span>02</span> Our philosophy</div><h2>Make the little<br /><em>things count.</em></h2></div><div className="about-band-copy"><p>We believe a baked snack can be more than something you eat between things. It can be a pause. A shared moment. A small reminder that your day deserves good stuff too.</p><div className="signature-rule"><span /> NutriCrust Foods</div></div></div></section>
    <section className="section-shell belief-section section-block"><SectionHeading eyebrow="What we believe" title="Good food. Good energy. No fuss." description="The principles we want every NutriCrust touchpoint to feel like." /><div className="belief-grid"><Belief number="01" title="Keep it craveable" text="Flavour and texture come first. Always." /><Belief number="02" title="Sweat the small stuff" text="From the bake to the box, details matter." /><Belief number="03" title="Leave room for joy" text="The everyday deserves a little celebration." /></div></section>
    <section className="section-shell why-nutricrust section-block"><div className="why-nutricrust-image"><img src="/images/plain-cookie-hero.jpg" alt="NutriCrust cookies arranged for a premium food photograph" /></div><div className="why-nutricrust-copy"><div className="eyebrow"><span>04</span> Why NutriCrust</div><h2>For cravings<br /><em>with character.</em></h2><p>We are not trying to make every snack. We are here to make the ones you reach for, remember and recommend.</p><p className="muted-copy">[Add brand differentiators and verified product details here.]</p></div></section>
    <section className="section-shell future-section section-block"><div className="future-number">05</div><div><div className="eyebrow"><span>05</span> Where we're going</div><h2>There is more<br /><em>to come.</em></h2><p>New flavours, thoughtful drops and more ways to make the humble cookie feel like an occasion. The next chapter is yours to taste.</p><span className="editable-note">[Add future vision and expansion details here.]</span></div><button className="button button-dark" onClick={() => navigate('/shop')}>Taste the first chapter <ArrowRight size={16} /></button></section>
  </>
}

function Belief({ number, title, text }) {
  return <article className="belief-card"><span>{number}</span><h3>{title}</h3><p>{text}</p></article>
}

function Contact({ showToast }) {
  const [sent, setSent] = useState(false)
  const submit = (event) => { event.preventDefault(); setSent(true); showToast('Your message is ready to send once a contact inbox is connected.', 'neutral') }
  return <>
    <PageIntro eyebrow="Say hello" title="Let's talk cookies." description="Questions, ideas, bulk orders or just a really strong opinion about cookies — we want to hear it." />
    <section className="section-shell contact-section section-block"><div className="contact-details"><div className="eyebrow"><span>01</span> Contact details</div><h2>Come say<br /><em>hello.</em></h2><p>Use the form or reach us through the channels below. All details are editable placeholders until confirmed.</p><div className="contact-list"><ContactDetail icon={<Mail size={18} />} label="Email" value={PLACEHOLDER} /><ContactDetail icon={<Phone size={18} />} label="Phone" value={PLACEHOLDER} /><ContactDetail icon={<MessageCircle size={18} />} label="WhatsApp" value={PLACEHOLDER} /><ContactDetail icon={<Camera size={18} />} label="Instagram" value={PLACEHOLDER} /><ContactDetail icon={<MapPin size={18} />} label="Business address" value={PLACEHOLDER} /></div></div><div className="contact-form-card"><div className="form-card-top"><span>02 / Your note</span><Send size={18} /></div>{sent ? <div className="form-success"><div className="success-icon"><Check size={25} /></div><h3>Message noted.</h3><p>Your contact form is working. Connect your inbox to complete the handoff.</p><button className="button button-outline" onClick={() => setSent(false)}>Send another</button></div> : <form onSubmit={submit} className="contact-form"><div className="form-row"><FormField label="Name" name="name" required /><FormField label="Email" name="email" type="email" required /></div><div className="form-row"><FormField label="Phone" name="phone" /><FormField label="Subject" name="subject" required /></div><label className="field-label" htmlFor="message">Message</label><textarea id="message" name="message" rows="5" required placeholder="Tell us what is on your mind" /><button className="button button-dark" type="submit">Send message <ArrowRight size={16} /></button></form>}</div></section>
    <section className="section-shell contact-bottom section-block"><div><CircleHelp size={22} /><strong>Prefer a quick answer?</strong><p>Take a look at our FAQ for product and order basics.</p></div><a href="/faq" onClick={(event) => { event.preventDefault(); window.history.pushState({}, '', '/faq'); window.dispatchEvent(new PopStateEvent('popstate')) }} className="text-link">Visit the FAQ <ArrowUpRight size={16} /></a></section>
  </>
}

function ContactDetail({ icon, label, value }) {
  return <div className="contact-detail"><span className="contact-detail-icon">{icon}</span><span><small>{label}</small><strong>{value}</strong></span></div>
}

function FormField({ label, name, type = 'text', required = false }) {
  return <div className="form-field"><label className="field-label" htmlFor={name}>{label}{required && <span>*</span>}</label><input id={name} name={name} type={type} required={required} /></div>
}

function FAQ() {
  const [open, setOpen] = useState(0)
  return <><PageIntro eyebrow="Need to know" title="Frequently asked." description="The useful bits, all in one place. Details marked in brackets are ready for the NutriCrust team to update." /><section className="section-shell faq-section section-block"><div className="faq-intro"><div className="faq-stamp"><CircleHelp size={29} /><span>Need<br />help?</span></div><p>Still curious? <a href="/contact">Talk to us.</a></p></div><div className="faq-list">{faqItems.map(([question, answer], index) => <div className={`faq-item ${open === index ? 'open' : ''}`} key={question}><button onClick={() => setOpen(open === index ? -1 : index)}><span><i>0{index + 1}</i>{question}</span>{open === index ? <ChevronUp size={19} /> : <ChevronDown size={19} />}</button>{open === index && <p>{answer}</p>}</div>)}</div></section></>
}

function Cart({ cart, cartSubtotal, navigate, updateQuantity, removeFromCart, showToast }) {
  const [coupon, setCoupon] = useState('')
  const [couponMessage, setCouponMessage] = useState('')
  const applyCoupon = (event) => { event.preventDefault(); setCouponMessage(coupon ? 'Coupon validation is ready to connect here.' : 'Enter a coupon code to continue.') }
  if (!cart.length) return <section className="empty-state section-shell"><div className="empty-icon"><Cookie size={38} /></div><div className="eyebrow"><span>Cart / 00</span></div><h1>Your cart is<br /><em>looking crumbly.</em></h1><p>There is nothing here yet. Let us fix that.</p><button className="button button-dark" onClick={() => navigate('/shop')}>Shop cookies <ArrowRight size={17} /></button></section>
  return <><PageIntro eyebrow={`Cart / ${String(cart.length).padStart(2, '0')}`} title="Your cookie queue." description="A quick look at what is coming your way." /><section className="section-shell cart-section section-block"><div className="cart-items"><div className="cart-items-heading"><span>Product</span><span>Quantity</span><span>Total</span></div>{cart.map((item) => <article className="cart-item" key={item.id}><div className="cart-item-product"><img src={item.image} alt={item.alt} /><div><p>{item.category}</p><h3>{item.name}</h3><span>{item.pack}</span></div></div><div className="quantity-control cart-quantity"><button onClick={() => updateQuantity(item.id, item.quantity - 1)} aria-label={`Decrease ${item.name} quantity`}><Minus size={15} /></button><span>{item.quantity}</span><button onClick={() => updateQuantity(item.id, item.quantity + 1)} aria-label={`Increase ${item.name} quantity`}><Plus size={15} /></button></div><div className="cart-item-total"><strong>{formatPrice(item.price * item.quantity)}</strong><button onClick={() => removeFromCart(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={16} /></button></div></article>)}</div><aside className="order-summary"><div className="summary-heading"><h2>Order summary</h2><span>{cartCountLabel(cart)}</span></div><div className="summary-line"><span>Subtotal</span><strong>{formatPrice(cartSubtotal)}</strong></div><div className="summary-line"><span>Shipping</span><span className="summary-placeholder">Calculated at checkout</span></div><div className="coupon-box"><span>Have a coupon?</span><form onSubmit={applyCoupon}><input value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Enter code" aria-label="Coupon code" /><button type="submit">Apply</button></form>{couponMessage && <small>{couponMessage}</small>}</div><div className="summary-total"><span>Estimated total</span><strong>{formatPrice(cartSubtotal)}</strong></div><p className="summary-note">Shipping and any valid offer will be confirmed at checkout.</p><button className="button button-dark full-button" onClick={() => navigate('/checkout')}>Continue to checkout <ArrowRight size={16} /></button><button className="continue-shopping" onClick={() => navigate('/shop')}>Continue shopping</button></aside></section></>
}

function cartCountLabel(cart) { const count = cart.reduce((sum, item) => sum + item.quantity, 0); return `${count} ${count === 1 ? 'item' : 'items'}` }

function Checkout({ cart, cartSubtotal, navigate, showToast }) {
  const [coupon, setCoupon] = useState('')
  const [complete, setComplete] = useState(false)
  const submit = (event) => { event.preventDefault(); setComplete(true); showToast('Checkout details captured. Payment gateway is ready to connect.', 'neutral') }
  if (!cart.length) return <section className="empty-state section-shell"><div className="empty-icon"><CreditCard size={36} /></div><div className="eyebrow"><span>Checkout</span></div><h1>Nothing to check<br /><em>out yet.</em></h1><p>Add a cookie to your cart first.</p><button className="button button-dark" onClick={() => navigate('/shop')}>Browse the shop <ArrowRight size={17} /></button></section>
  if (complete) return <section className="checkout-complete section-shell"><div className="success-icon"><Check size={26} /></div><div className="eyebrow"><span>Order handoff</span></div><h1>Your details are<br /><em>in good hands.</em></h1><p>This checkout flow is working. Connect your payment gateway and order confirmation service to complete the final handoff.</p><div className="complete-reference">Payment method placeholder <span>•</span> Order reference placeholder</div><button className="button button-dark" onClick={() => navigate('/')}>Back to home <ArrowRight size={17} /></button></section>
  return <><PageIntro eyebrow="Checkout" title="Almost at the good part." description="Share your details below. Payment is kept as a gateway-ready placeholder for now." /><section className="section-shell checkout-section section-block"><form className="checkout-form" onSubmit={submit}><div className="checkout-form-heading"><span>01 / Delivery details</span><ShieldCheck size={18} /></div><div className="form-row"><FormField label="Full Name" name="fullName" required /><FormField label="Mobile" name="mobile" type="tel" required /></div><FormField label="Email" name="checkoutEmail" type="email" required /><FormField label="Address" name="address" required /><FormField label="Apartment / Flat" name="apartment" /><div className="form-row"><FormField label="Area" name="area" required /><FormField label="City" name="city" required /></div><div className="form-row three-fields"><FormField label="State" name="state" required /><FormField label="PIN Code" name="pin" required /></div><div className="payment-placeholder"><div className="payment-heading"><span>02 / Payment method</span><CreditCard size={18} /></div><div className="payment-option"><span className="radio-dot" /><div><strong>Payment gateway placeholder</strong><p>Connect your preferred provider here.</p></div><span className="editable-chip">Editable</span></div></div><label className="consent-row"><input type="checkbox" required /><span>I confirm that my details are correct.</span></label><button className="button button-dark full-button" type="submit">Place order <ArrowRight size={17} /></button></form><aside className="order-summary checkout-summary"><div className="summary-heading"><h2>Your order</h2><span>{cartCountLabel(cart)}</span></div>{cart.map((item) => <div className="checkout-item" key={item.id}><img src={item.image} alt={item.alt} /><div><strong>{item.name}</strong><span>{item.quantity} × {formatPrice(item.price)}</span></div><b>{formatPrice(item.quantity * item.price)}</b></div>)}<div className="summary-divider" /><div className="summary-line"><span>Subtotal</span><strong>{formatPrice(cartSubtotal)}</strong></div><div className="summary-line"><span>Shipping</span><span className="summary-placeholder">Calculated at checkout</span></div><div className="checkout-coupon"><label htmlFor="checkout-coupon">Coupon</label><div><input id="checkout-coupon" value={coupon} onChange={(event) => setCoupon(event.target.value)} placeholder="Enter code" /><button type="button" onClick={() => showToast(coupon ? 'Coupon validation is ready to connect here.' : 'Enter a coupon code.', 'neutral')}>Apply</button></div></div><div className="summary-total"><span>Estimated total</span><strong>{formatPrice(cartSubtotal)}</strong></div><p className="summary-note">Final shipping and offer adjustments will be confirmed once connected.</p></aside></section></>
}

function PolicyPage({ path }) {
  const content = {
    '/privacy-policy': ['Privacy Policy', 'How we handle your information.'],
    '/terms': ['Terms & Conditions', 'The terms for using NutriCrust Foods.'],
    '/shipping-policy': ['Shipping Policy', 'What to expect when your order is ready to travel.'],
    '/refund-policy': ['Refund Policy', 'The framework for cancellations, returns and refunds.'],
  }[path]
  return <><PageIntro eyebrow="Important details" title={content[0]} description={content[1]} /><section className="section-shell policy-section section-block"><div className="policy-notice"><ShieldCheck size={20} /><span>Editable policy placeholder</span></div><h2>{content[0]}</h2><p>{PLACEHOLDER} NutriCrust Foods will publish the final, reviewed policy copy here before launch.</p><p>{PLACEHOLDER} Add effective date, applicable process and support contact details here.</p><div className="policy-lines"><span>Last updated: {PLACEHOLDER}</span><span>Questions: {PLACEHOLDER}</span></div></section></>
}

function NotFound({ navigate }) {
  return <section className="empty-state section-shell"><div className="empty-icon"><Cookie size={38} /></div><div className="eyebrow"><span>404 / Crumb lost</span></div><h1>This page took<br /><em>a wrong turn.</em></h1><p>Let us get you back to the good stuff.</p><button className="button button-dark" onClick={() => navigate('/')}>Back home <ArrowRight size={17} /></button></section>
}

function Footer({ navigate }) {
  const go = (to) => (event) => { event.preventDefault(); navigate(to) }
  return <footer className="site-footer"><div className="section-shell footer-main"><div className="footer-brand"><a className="brand-lockup footer-logo" href="/" onClick={go('/')}><span className="brand-mark"><Cookie size={18} strokeWidth={2.5} /></span><span className="brand-name">Nutri<span>Crust</span></span></a><p>Premium cookies for everyday cravings and memorable little moments.</p><span className="footer-social-placeholder"><Camera size={16} /> [Instagram handle]</span></div><div className="footer-column"><h3>Explore</h3><a href="/shop" onClick={go('/shop')}>Shop cookies <ArrowUpRight size={13} /></a><a href="/about" onClick={go('/about')}>Our story <ArrowUpRight size={13} /></a><a href="/faq" onClick={go('/faq')}>FAQ <ArrowUpRight size={13} /></a></div><div className="footer-column"><h3>Say hello</h3><span>{PLACEHOLDER}</span><span>{PLACEHOLDER}</span><span>{PLACEHOLDER}</span><a href="/contact" onClick={go('/contact')}>Contact form <ArrowUpRight size={13} /></a></div><div className="footer-column"><h3>Fine print</h3><a href="/privacy-policy" onClick={go('/privacy-policy')}>Privacy Policy</a><a href="/terms" onClick={go('/terms')}>Terms & Conditions</a><a href="/shipping-policy" onClick={go('/shipping-policy')}>Shipping Policy</a><a href="/refund-policy" onClick={go('/refund-policy')}>Refund Policy</a></div></div><div className="section-shell footer-bottom"><span>© {new Date().getFullYear()} NutriCrust Foods</span><span>Made for the moments in between.</span><span className="footer-mark">NC <span>✳</span></span></div></footer>
}

function ArrowDownMark() { return <span className="arrow-down-mark">↓</span> }

createRoot(document.getElementById('root')).render(<App />)
