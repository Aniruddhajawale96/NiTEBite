import { useEffect, useMemo, useState } from 'react'
import { ProductCard } from '../components/ui/ReferenceComponents'
import { AddToCartControl, ProductModal } from '../components/ui/ReactiveCartUI'
import { useMenu, type MenuViewItem } from '../hooks/useMenu'
import { formatINR } from '../lib/api'
import { toSlug } from '../data/menu'

type QuickFilterId = 'all' | 'bestseller' | 'spicy' | 'veg' | 'nonveg'

const QUICK_FILTERS: ReadonlyArray<{ id: QuickFilterId; label: string }> = [
  { id: 'all', label: 'ALL' },
  { id: 'bestseller', label: '★ BESTSELLERS' },
  { id: 'spicy', label: 'SPICY' },
  { id: 'veg', label: 'VEG ONLY' },
  { id: 'nonveg', label: 'NON-VEG' },
]

interface FilteredCategory {
  id: string
  label: string
  items: MenuViewItem[]
}

export default function Menu({ initialSlug = null }: { initialSlug?: string | null }) {
  const { categories, loading, error, reload } = useMenu()
  const [activeCategory, setActiveCategory] = useState<string>('')
  const [quickFilter, setQuickFilter] = useState<QuickFilterId>('all')
  const [search, setSearch] = useState<string>('')
  const [inspectedItem, setInspectedItem] = useState<MenuViewItem | null>(null)

  // Open the product modal for /menu/:slug once the live menu is available
  useEffect(() => {
    if (!initialSlug) return
    if (!window.location.pathname.startsWith('/menu/')) return
    for (const cat of categories) {
      const match = cat.items.find((item) => item.slug === initialSlug)
      if (match) {
        setInspectedItem(match)
        return
      }
    }
  }, [initialSlug, categories])

  // Honor /menu#category-id or /menu#category-slug on mount (and after menu loads)
  useEffect(() => {
    if (!categories.length) return
    const hash = window.location.hash.replace(/^#/, '')
    if (!hash) return
    const raw = hash.replace(/^menu-/, '')
    const target = categories.find((cat) => cat.id === raw || toSlug(cat.label) === raw)
    if (!target) return
    const t = setTimeout(() => {
      const el = document.getElementById('menu-' + target.id)
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 148
        window.scrollTo({ top, behavior: 'smooth' })
      }
      setActiveCategory(target.id)
    }, 120)
    return () => clearTimeout(t)
  }, [categories])

  // Filter categories by quickFilter & search query
  const filteredCategories = useMemo<FilteredCategory[]>(() => {
    const q = search.trim().toLowerCase()
    return categories
      .map((cat): FilteredCategory | null => {
        const items = cat.items.filter((item) => {
          if (quickFilter === 'bestseller' && !item.bestseller) return false
          if (quickFilter === 'spicy' && !item.spicy) return false
          if (quickFilter === 'veg' && !item.is_veg) return false
          if (quickFilter === 'nonveg' && item.is_veg) return false
          if (q) {
            const hay = `${item.name} ${item.description || ''} ${cat.label}`.toLowerCase()
            if (!hay.includes(q)) return false
          }
          return true
        })

        return items.length ? { id: cat.id, label: cat.label, items } : null
      })
      .filter((cat): cat is FilteredCategory => cat !== null)
  }, [categories, quickFilter, search])

  // Scroll-spy for visible category pills
  useEffect(() => {
    if (!filteredCategories.length) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        let current = filteredCategories[0].id
        for (const cat of filteredCategories) {
          const el = document.getElementById('menu-' + cat.id)
          if (el && el.getBoundingClientRect().top - 165 <= 0) {
            current = cat.id
          }
        }
        setActiveCategory(current)
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [filteredCategories])

  const scrollTo = (id: string) => {
    setActiveCategory(id)
    const el = document.getElementById('menu-' + id)
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 148
      window.scrollTo({ top, behavior: 'smooth' })
    }
  }

  const handleCloseModal = () => {
    setInspectedItem(null)
    if (window.location.pathname.startsWith('/menu/')) {
      window.history.replaceState(null, '', '/menu')
    }
  }

  return (
    <main className="bg-cream">
      {/* Hero */}
      <div className="mx-auto max-w-[1440px] px-8 pt-[clamp(48px,6vw,84px)] pb-0 text-center max-[760px]:px-5">
        <span className="mb-4 block font-body text-[15px] font-bold leading-none tracking-[0.1em] text-mustard uppercase">
          OUR MENU
        </span>
        <h1 className="m-0 mb-8 font-brand text-[clamp(40px,6vw,88px)] font-normal leading-[0.95] tracking-[-0.04em] text-ink uppercase">
          TWIRLED. LOADED. SERVED.
        </h1>
      </div>

      {/* Photo strip */}
      <div className="relative mx-auto max-w-[1440px] px-8 pt-0 pb-8 max-[760px]:px-5">
        <div className="relative h-[240px] overflow-hidden rounded-[16px] after:absolute after:inset-0 after:rounded-[16px] after:bg-black/28 after:content-[''] max-[760px]:h-[170px] max-[760px]:rounded-[12px]">
          <img
            src="/assets/reference/maggi-fries.png"
            alt="Nitebite food — Maggi and fries"
            loading="eager"
            className="block h-full w-full object-cover"
          />
        </div>
      </div>

      {/* Sticky Filter & Search Toolbar */}
      <div className="sticky top-[84px] z-[800] border-b border-black/[0.06] bg-cream/95 py-3 backdrop-blur-[6px] max-[960px]:top-[70px]">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-3 px-8 max-[760px]:px-5">
          {/* Search + quick tags */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2">
              {QUICK_FILTERS.map((qf) => {
                const isActive = quickFilter === qf.id
                return (
                  <button
                    key={qf.id}
                    type="button"
                    onClick={() => setQuickFilter(qf.id)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-[36px] cursor-pointer items-center rounded-full border-[1.5px] px-4 font-body text-[13px] font-semibold tracking-[0.04em] uppercase transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.97] ${
                      isActive
                        ? 'border-ink bg-ink text-cream'
                        : 'border-black/15 bg-card/70 text-ink hover:border-ink'
                    }`}
                  >
                    {qf.label}
                  </button>
                )
              })}
            </div>

            <div className="relative min-w-[230px] flex-1 max-w-[320px] max-[640px]:max-w-full max-[640px]:basis-full">
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search dishes..."
                aria-label="Search menu items"
                className="h-[38px] w-full rounded-full border-[1.5px] border-black/15 bg-white pr-9 pl-4 font-body text-[14px] text-ink outline-none transition-colors duration-150 placeholder:text-muted focus:border-ink"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 flex h-6 w-6 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-0 bg-card text-[14px] text-ink hover:bg-ink hover:text-cream"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* Category jump pills */}
          {filteredCategories.length > 0 && (
            <nav aria-label="Menu categories">
              <div className="flex gap-[10px] overflow-x-auto pb-0.5 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden">
                {filteredCategories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => scrollTo(cat.id)}
                    type="button"
                    className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center rounded-full border-2 border-nb-red px-5 font-body text-[14px] font-semibold leading-none whitespace-nowrap no-underline transition-[background-color,color,border-color,transform] duration-[180ms] active:scale-[0.97] ${
                      activeCategory === cat.id
                        ? 'bg-nb-red text-cream'
                        : 'bg-transparent text-ink hover:bg-nb-red hover:text-cream'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </nav>
          )}
        </div>
      </div>

      {/* Category sections */}
      <div className="pt-8">
        {loading && categories.length === 0 ? (
          <div className="mx-auto max-w-[1440px] px-8 pb-[clamp(48px,6vw,80px)] max-[760px]:px-5">
            <div className="mb-6 h-10 w-56 animate-pulse rounded-full bg-card" />
            <div className="grid grid-cols-4 gap-4 max-[1000px]:grid-cols-2 max-[480px]:gap-[10px]">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-[320px] animate-pulse rounded-[14px] bg-card" />
              ))}
            </div>
          </div>
        ) : error ? (
          <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-4 px-8 py-20 text-center max-[760px]:px-5">
            <h2 className="m-0 font-brand text-[32px] uppercase">COULDN&apos;T LOAD THE MENU</h2>
            <p className="m-0 font-body text-[16px] text-muted">
              {error || 'Something went wrong while fetching the menu.'}
            </p>
            <button
              type="button"
              onClick={reload}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border-0 bg-nb-red px-6 font-body text-[15px] font-semibold text-cream hover:bg-ink"
            >
              TRY AGAIN
            </button>
          </div>
        ) : categories.length === 0 ? (
          <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-4 px-8 py-20 text-center max-[760px]:px-5">
            <h2 className="m-0 font-brand text-[32px] uppercase">NO DISHES AVAILABLE</h2>
            <p className="m-0 font-body text-[16px] text-muted">
              Our menu is being updated. Check back soon.
            </p>
            <button
              type="button"
              onClick={reload}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border-0 bg-nb-red px-6 font-body text-[15px] font-semibold text-cream hover:bg-ink"
            >
              REFRESH MENU
            </button>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="mx-auto flex max-w-[1440px] flex-col items-center gap-4 px-8 py-20 text-center max-[760px]:px-5">
            <h2 className="m-0 font-brand text-[32px] uppercase">NO MATCHING DISHES</h2>
            <p className="m-0 font-body text-[16px] text-muted">
              Try clearing your search or switching back to all items.
            </p>
            <button
              type="button"
              onClick={() => {
                setQuickFilter('all')
                setSearch('')
              }}
              className="inline-flex min-h-[44px] cursor-pointer items-center rounded-full border-0 bg-nb-red px-6 font-body text-[15px] font-semibold text-cream hover:bg-ink"
            >
              SHOW ALL ITEMS
            </button>
          </div>
        ) : (
          filteredCategories.map((cat) => (
            <section
              key={cat.id}
              id={'menu-' + cat.id}
              aria-label={cat.label}
              className="mx-auto max-w-[1440px] px-8 pt-0 pb-[clamp(48px,6vw,80px)] max-[760px]:px-5"
            >
              <div className="mb-6 flex items-baseline justify-between gap-4">
                <h2 className="m-0 font-brand text-[clamp(28px,3.5vw,48px)] font-normal leading-none tracking-[-0.03em] text-ink uppercase">
                  {cat.label}
                </h2>
                <span className="font-body text-[13px] font-semibold tracking-[0.08em] text-muted uppercase">
                  {cat.items.length} {cat.items.length === 1 ? 'ITEM' : 'ITEMS'}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-4 max-[1000px]:grid-cols-2 max-[480px]:grid-cols-2 max-[480px]:gap-[10px]">
                {cat.items.map((item) => (
                  <ProductCard
                    key={item.id}
                    name={item.name.toUpperCase()}
                    price={formatINR(item.price)}
                    image={item.image}
                    badge={item.badge}
                    onClick={() => setInspectedItem(item)}
                  >
                    <div className="mt-4">
                      <AddToCartControl item={item} />
                    </div>
                  </ProductCard>
                ))}
              </div>
            </section>
          ))
        )}
      </div>

      <p className="mx-auto max-w-[1440px] px-8 pt-0 pb-[clamp(72px,8vw,112px)] text-center font-body text-[14px] font-normal leading-[1.5] text-muted max-[760px]:px-5">
        Prices are in INR. Tap any dish for details or add straight to your cart.
      </p>

      <ProductModal item={inspectedItem} onClose={handleCloseModal} />
    </main>
  )
}
