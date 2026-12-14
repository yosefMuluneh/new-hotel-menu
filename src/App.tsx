import { useMemo, useState } from 'react'
import { AlertCircle, Check, Clock3, Flame, Leaf, Search, SlidersHorizontal, UtensilsCrossed, X } from 'lucide-react'
import { useMenuData, type MenuItem } from './lib/menu'

const dietaryFilters = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten free' },
  { value: 'dairy-free', label: 'Dairy free' },
]

function formatPrice(price: number, currency?: string) {
  return `${price.toLocaleString('en-ET')} ${currency || 'Br'}`
}

function DishCard({ item, onSelect }: { item: MenuItem; onSelect: (item: MenuItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white text-left shadow-[0_3px_14px_rgba(18,48,35,0.035)] transition duration-200 hover:-translate-y-1 hover:border-[#c99a42]/60 hover:shadow-[0_14px_35px_rgba(18,48,35,0.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c99a42]"
    >
      <div className="relative aspect-[5/3] overflow-hidden bg-[#e9e6dc]">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" onError={(event) => { event.currentTarget.style.display = 'none' }} />
        ) : (
          <div className="grid h-full place-items-center text-[#9b9b87]"><UtensilsCrossed size={34} strokeWidth={1.3} /></div>
        )}
        {item.isPopular && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#173f30] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#f4d38b]"><Flame size={12} /> Guest favourite</span>}
        {!item.isAvailable && <span className="absolute right-3 top-3 rounded-full bg-black/70 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-white">Unavailable</span>}
      </div>
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-semibold leading-snug text-[#183d2f] group-hover:text-[#9a6c22]">{item.name}</h3>
            {item.nameAmharic && <p className="mt-1 text-sm text-[#8a887d]" lang="am">{item.nameAmharic}</p>}
          </div>
          <span className="shrink-0 text-sm font-semibold text-[#9a6c22]">{formatPrice(item.price, item.currency)}</span>
        </div>
        {item.description && <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#77786e]">{item.description}</p>}
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-[#77786e]">
          {item.preparationMinutes != null && <span className="inline-flex items-center gap-1"><Clock3 size={13} /> {item.preparationMinutes} min</span>}
          {item.calories != null && <span>{item.calories} kcal</span>}
          {item.dietary?.slice(0, 2).map((tag) => <span key={tag} className="rounded-full bg-[#edf2eb] px-2.5 py-1 text-[#41644c]">{tag.replace('-', ' ')}</span>)}
        </div>
      </div>
    </button>
  )
}

export default function App() {
  const { categories, menuItems, loading, error } = useMenuData()
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [activeDiet, setActiveDiet] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)

  const availableItems = useMemo(() => menuItems.filter((item) => item.isAvailable !== false), [menuItems])
  const categoryIds = useMemo(() => new Set(categories.map((category) => category.id)), [categories])
  const hasUncategorisedItems = availableItems.some((item) => !categoryIds.has(item.categoryId))
  const visibleCategories = useMemo(() => [
    { id: 'all', name: 'All dishes' },
    ...categories,
    ...(hasUncategorisedItems ? [{ id: '__more__', name: 'More...' }] : []),
  ], [categories, hasUncategorisedItems])

  const filteredItems = useMemo(() => availableItems.filter((item) => {
    const matchesCategory = activeCategory === 'all'
      || (activeCategory === '__more__' ? !categoryIds.has(item.categoryId) : item.categoryId === activeCategory)
    const term = search.trim().toLocaleLowerCase()
    const matchesSearch = !term || [item.name, item.nameAmharic, item.description].some((value) => value?.toLocaleLowerCase().includes(term))
    const matchesDiet = !activeDiet || item.dietary?.includes(activeDiet)
    return matchesCategory && matchesSearch && matchesDiet
  }), [availableItems, activeCategory, categoryIds, search, activeDiet])

  const activeCategoryName = visibleCategories.find((category) => category.id === activeCategory)?.name ?? 'All dishes'

  return (
    <main className="min-h-screen bg-[#f5f3ec] text-[#1b352b]">
      <header className="relative overflow-hidden bg-[#123b2c] text-[#fbf7ed]">
        <div className="absolute -right-24 -top-40 h-[27rem] w-[27rem] rounded-full border border-white/10" />
        <div className="absolute -right-5 -top-24 h-[21rem] w-[21rem] rounded-full border border-[#d6a74f]/20" />
        <div className="relative mx-auto max-w-7xl px-5 pb-12 pt-6 sm:px-8 sm:pb-16 lg:px-12">
          <div className="flex items-center justify-between border-b border-white/15 pb-5">
            <a href="/" className="flex items-center gap-3" aria-label="Grand Addis Hotel home">
              <span className="grid size-11 place-items-center rounded-xl border border-[#d5ad61]/50 bg-white/5 text-[#e5bd70]"><UtensilsCrossed size={20} strokeWidth={1.6} /></span>
              <span><span className="block text-sm font-semibold tracking-[0.12em] sm:text-base">GRAND ADDIS</span><span className="mt-0.5 block text-[9px] tracking-[0.28em] text-[#d8cbb1]">HOTEL & SUITES</span></span>
            </a>
            <span className="hidden rounded-full border border-white/20 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#e8d9b9] sm:inline-flex">Dining menu</span>
            <span className="rounded-full border border-[#d5ad61]/40 px-3 py-1.5 text-xs font-medium text-[#e5bd70] sm:hidden">Menu</span>
          </div>

          <div className="grid items-end gap-8 pt-12 sm:pt-16 lg:grid-cols-[1fr_auto]">
            <div className="max-w-2xl">
              <p className="mb-4 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#e5bd70]"><span className="h-px w-7 bg-[#d5ad61]" /> A taste of Ethiopia</p>
              <h1 className="font-serif text-5xl font-medium leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">Good food, <span className="text-[#e5bd70]">beautifully</span><br className="hidden sm:block" /> served.</h1>
              <p className="mt-5 max-w-lg text-sm leading-7 text-[#d4ddd4] sm:text-base">Explore our kitchen’s selection of thoughtfully prepared dishes, local favourites, and refreshing creations.</p>
            </div>
            <div className="hidden min-w-44 border-l border-white/20 pb-1 pl-6 lg:block">
              <p className="text-[10px] uppercase tracking-[0.2em] text-[#c6cfc5]">Freshly prepared</p>
              <p className="mt-2 font-serif text-2xl text-[#f0d39a]">Made with care.</p>
            </div>
          </div>
        </div>
        <div className="h-1 bg-gradient-to-r from-[#8e642b] via-[#e3bb6b] to-[#8e642b]" />
      </header>

      <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 lg:px-12">
        <div className="sticky top-0 z-20 -mx-5 border-b border-[#e7e2d6] bg-[#f5f3ec]/95 px-5 py-4 backdrop-blur-md sm:-mx-8 sm:px-8 lg:-mx-12 lg:px-12">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative min-w-0 flex-1 lg:max-w-md">
              <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#8b8b7e]" />
              <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes and ingredients..." className="h-12 w-full rounded-xl border border-[#e2ddcf] bg-white pl-11 pr-11 text-sm text-[#1b352b] outline-none transition placeholder:text-[#a09d91] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" />
              {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-3 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-[#77786e] hover:bg-[#f0eee7]"><X size={15} /></button>}
            </div>
            <button type="button" onClick={() => setShowFilters((value) => !value)} className={`inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-medium transition lg:hidden ${showFilters || activeDiet ? 'border-[#244d3a] bg-[#e8eee7] text-[#244d3a]' : 'border-[#e2ddcf] bg-white text-[#526056]'}`}><SlidersHorizontal size={16} /> Dietary filters {activeDiet && <span className="size-1.5 rounded-full bg-[#b98737]" />}</button>
          </div>
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {visibleCategories.map((category) => (
              <button key={category.id} type="button" onClick={() => setActiveCategory(category.id)} className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold transition ${activeCategory === category.id ? 'bg-[#173f30] text-[#f4d38b] shadow-sm' : 'border border-[#e3deD2] bg-white/70 text-[#666d63] hover:border-[#bda36f] hover:text-[#173f30]'}`}>{category.name}</button>
            ))}
          </div>
          <div className={`${showFilters ? 'flex' : 'hidden'} mt-3 flex-wrap gap-2 lg:flex`}>
            {dietaryFilters.map((filter) => (
              <button key={filter.value} type="button" onClick={() => setActiveDiet((current) => current === filter.value ? null : filter.value)} className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition ${activeDiet === filter.value ? 'border-[#52745a] bg-[#e6eee5] text-[#244d3a]' : 'border-[#e3deD2] bg-white/60 text-[#72766d] hover:border-[#bda36f]'}`}>
                {activeDiet === filter.value ? <Check size={13} /> : <Leaf size={13} />}{filter.label}
              </button>
            ))}
            {activeDiet && <button type="button" onClick={() => setActiveDiet(null)} className="px-2 text-xs text-[#8c6a35] underline underline-offset-2">Clear filter</button>}
          </div>
        </div>

        {error && <div role="alert" className="mt-8 flex items-start gap-3 rounded-xl border border-[#e6c7a5] bg-[#fff8ed] p-4 text-sm text-[#80572c]"><AlertCircle size={18} className="mt-0.5 shrink-0" /><div><p className="font-semibold">We couldn’t load the menu</p><p className="mt-1 break-words text-xs leading-5">{error}</p><p className="mt-2 text-xs">Check your Firebase configuration and Firestore read permissions.</p></div></div>}

        <div className="flex items-end justify-between gap-4 pb-5 pt-9 sm:pt-11">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a27b3d]">From our kitchen</p><h2 className="mt-2 font-serif text-3xl text-[#183d2f] sm:text-4xl">{activeCategoryName}</h2></div>
          <p className="pb-1 text-xs text-[#858579]">{loading ? 'Loading menu…' : `${filteredItems.length} ${filteredItems.length === 1 ? 'dish' : 'dishes'}`}</p>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white"><div className="aspect-[5/3] animate-pulse bg-[#e8e5dc]" /><div className="space-y-3 p-5"><div className="h-4 w-2/3 animate-pulse rounded bg-[#e8e5dc]" /><div className="h-3 w-full animate-pulse rounded bg-[#efede7]" /><div className="h-3 w-1/2 animate-pulse rounded bg-[#efede7]" /></div></div>)}
          </div>
        ) : filteredItems.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => <DishCard key={item.id} item={item} onSelect={setSelectedItem} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d9d3c5] bg-white/60 px-6 py-16 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#e9eee7] text-[#52745a]"><Search size={20} /></span>
            <h3 className="mt-4 font-serif text-2xl text-[#183d2f]">Nothing on the menu yet</h3>
            <p className="mt-2 text-sm text-[#858579]">{search || activeDiet ? 'Try changing your search or filters.' : 'There are no available dishes in this section right now.'}</p>
            {(search || activeDiet || activeCategory !== 'all') && <button type="button" onClick={() => { setSearch(''); setActiveDiet(null); setActiveCategory('all') }} className="mt-5 text-xs font-semibold text-[#936a2b] underline underline-offset-4">Clear filters</button>}
          </div>
        )}

        <footer className="mt-16 flex flex-col items-center border-t border-[#e3deD2] pt-8 text-center">
          <span className="grid size-9 place-items-center rounded-xl bg-[#173f30] text-[#e5bd70]"><UtensilsCrossed size={16} /></span>
          <p className="mt-3 text-xs font-semibold tracking-[0.16em] text-[#244d3a]">GRAND ADDIS HOTEL & SUITES</p>
          <p className="mt-1 text-[11px] text-[#929084]">Thoughtfully simple dining.</p>
        </footer>
      </section>

      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#10251d]/70 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={() => setSelectedItem(null)}>
          <section role="dialog" aria-modal="true" aria-labelledby="dish-title" className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[#fbfaf6] shadow-2xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()}>
            <button type="button" onClick={() => setSelectedItem(null)} aria-label="Close dish details" className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm"><X size={18} /></button>
            <div className="aspect-[16/9] bg-[#e9e6dc]">
              {selectedItem.imageUrl && <img src={selectedItem.imageUrl} alt={selectedItem.name} className="h-full w-full object-cover" />}
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4"><div><h2 id="dish-title" className="font-serif text-3xl text-[#183d2f]">{selectedItem.name}</h2>{selectedItem.nameAmharic && <p className="mt-1 text-sm text-[#89877c]" lang="am">{selectedItem.nameAmharic}</p>}</div><p className="shrink-0 pt-1 text-lg font-semibold text-[#9a6c22]">{formatPrice(selectedItem.price, selectedItem.currency)}</p></div>
              {selectedItem.description && <p className="mt-5 text-sm leading-7 text-[#6f7168]">{selectedItem.description}</p>}
              {selectedItem.portion && <p className="mt-4 text-xs text-[#77786e]">Portion: <span className="font-medium text-[#244d3a]">{selectedItem.portion}</span></p>}
              <div className="mt-5 flex flex-wrap gap-2">{selectedItem.dietary?.map((tag) => <span key={tag} className="inline-flex items-center gap-1.5 rounded-full bg-[#e9eee7] px-3 py-1.5 text-xs text-[#41644c]"><Leaf size={12} />{tag.replace('-', ' ')}</span>)}</div>
              <button type="button" onClick={() => setSelectedItem(null)} className="mt-7 w-full rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] transition hover:bg-[#22523d]">Back to menu</button>
            </div>
          </section>
        </div>
      )}
    </main>
  )
}
