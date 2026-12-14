import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import {
  AlertCircle,
  Bell,
  Check,
  CheckCircle2,
  Clock3,
  Flame,
  Leaf,
  LoaderCircle,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from 'lucide-react'
import { useMenuData, type MenuItem } from './lib/menu'
import { createWaiterCall, type WaiterReason } from './lib/waiterCalls'

const dietaryFilters = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten free' },
  { value: 'dairy-free', label: 'Dairy free' },
]

const waiterReasons: { value: WaiterReason; label: string; description: string }[] = [
  { value: 'bill', label: 'Bill', description: 'Request your bill' },
  { value: 'order', label: 'Order', description: 'Place an order' },
  { value: 'refill-water', label: 'Refill water', description: 'Request more water' },
  { value: 'urgent', label: 'Urgent', description: 'I need assistance' },
]

function formatPrice(price: number, currency?: string) {
  return price.toLocaleString('en-ET') + ' ' + (currency || 'Br')
}

function DishCard({ item, onSelect }: { item: MenuItem; onSelect: (item: MenuItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group flex min-h-[142px] w-full overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white text-left shadow-[0_3px_14px_rgba(18,48,35,0.035)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c99a42]/60 hover:shadow-[0_14px_35px_rgba(18,48,35,0.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c99a42] sm:block sm:min-h-0"
    >
      <div className="relative w-[34%] min-w-[108px] max-w-[132px] shrink-0 self-stretch overflow-hidden bg-[#e9e6dc] sm:h-auto sm:aspect-[5/3] sm:w-full sm:max-w-none">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 sm:static" onError={(event) => { event.currentTarget.style.display = 'none' }} />
        ) : (
          <div className="absolute inset-0 grid place-items-center text-[#9b9b87] sm:static sm:h-full"><UtensilsCrossed size={27} strokeWidth={1.3} /></div>
        )}
        {item.isPopular && <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-[#173f30] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-[#f4d38b] sm:left-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-[10px] sm:tracking-[0.12em]"><Flame size={10} /> Popular</span>}
        {!item.isAvailable && <span className="absolute bottom-1.5 left-1.5 rounded-full bg-black/70 px-2 py-1 text-[8px] font-semibold uppercase tracking-wider text-white sm:bottom-auto sm:left-auto sm:right-3 sm:top-3 sm:px-3 sm:text-[10px]">Unavailable</span>}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1.5 p-3 sm:p-4 sm:py-5">
        <div className="flex min-w-0 flex-wrap items-start justify-between gap-x-2 gap-y-1">
          <h3 className="min-w-0 flex-1 text-[14px] font-semibold leading-[1.3] text-[#183d2f] group-hover:text-[#9a6c22] sm:text-base">{item.name}</h3>
          <span className="shrink-0 whitespace-nowrap text-[11px] font-semibold leading-5 text-[#9a6c22] sm:text-sm">{formatPrice(item.price, item.currency)}</span>
        </div>
        {item.nameAmharic && <p className="line-clamp-1 text-[11px] leading-4 text-[#8a887d] sm:text-sm" lang="am">{item.nameAmharic}</p>}
        {item.description && <p className="line-clamp-2 text-[11px] leading-[1.45] text-[#77786e] sm:mt-1 sm:text-sm sm:leading-6">{item.description}</p>}
        <div className="mt-0.5 flex min-w-0 flex-nowrap items-center gap-2 overflow-hidden text-[10px] leading-5 text-[#77786e] sm:mt-2 sm:gap-3 sm:text-[11px]">
          {item.preparationMinutes != null && <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap"><Clock3 size={11} /> {item.preparationMinutes} min</span>}
          {item.calories != null && <span className="shrink-0 whitespace-nowrap">{item.calories} kcal</span>}
          {item.dietary?.slice(0, 1).map((tag) => <span key={tag} className="max-w-[82px] truncate rounded-full bg-[#edf2eb] px-2 py-0.5 text-[#41644c]">{tag.replace('-', ' ')}</span>)}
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

  const [waiterModalOpen, setWaiterModalOpen] = useState(false)
  const [tableOrRoom, setTableOrRoom] = useState('')
  const [waiterReason, setWaiterReason] = useState<WaiterReason | null>(null)
  const [waiterNote, setWaiterNote] = useState('')
  const [submittingCall, setSubmittingCall] = useState(false)
  const [waiterError, setWaiterError] = useState<string | null>(null)
  const [submittedCallId, setSubmittedCallId] = useState<string | null>(null)

  const availableItems = useMemo(() => menuItems.filter((item) => item.isAvailable !== false), [menuItems])
  const categoryIds = useMemo(() => new Set(categories.map((category) => category.id)), [categories])
  const hasUncategorisedItems = availableItems.some((item) => !categoryIds.has(item.categoryId))
  const searchTerm = search.trim().toLocaleLowerCase()

  const matchingItems = useMemo(() => availableItems.filter((item) => {
    const matchesSearch = !searchTerm || [item.name, item.nameAmharic, item.description].some((value) => value?.toLocaleLowerCase().includes(searchTerm))
    const matchesDiet = !activeDiet || item.dietary?.includes(activeDiet)
    return matchesSearch && matchesDiet
  }), [availableItems, searchTerm, activeDiet])

  const categorySections = useMemo(() => {
    const sections = categories.map((category) => ({
      id: category.id,
      name: category.name,
      items: matchingItems.filter((item) => item.categoryId === category.id),
    }))
    if (hasUncategorisedItems) {
      sections.push({
        id: '__more__',
        name: 'More...',
        items: matchingItems.filter((item) => !categoryIds.has(item.categoryId)),
      })
    }
    return sections.filter((section) => section.items.length > 0)
  }, [categories, matchingItems, hasUncategorisedItems, categoryIds])

  const sectionRefs = useRef<Record<string, HTMLElement | null>>({})
  const visibleCategoryIds = categorySections.map((section) => section.id)

  useEffect(() => {
    if (!visibleCategoryIds.length) {
      setActiveCategory('')
      return
    }
    if (!visibleCategoryIds.includes(activeCategory)) setActiveCategory(visibleCategoryIds[0])
  }, [activeCategory, visibleCategoryIds.join('|')])

  useEffect(() => {
    const nodes = Object.entries(sectionRefs.current).filter(([id, node]) => visibleCategoryIds.includes(id) && node)
    if (!nodes.length) return

    const observer = new IntersectionObserver((entries) => {
      const candidates = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (candidates[0]) {
        const nextId = (candidates[0].target as HTMLElement).dataset.categorySection
        if (nextId) setActiveCategory(nextId)
      }
    }, { rootMargin: '-155px 0px -65% 0px', threshold: 0 })

    nodes.forEach(([, node]) => node && observer.observe(node))
    return () => observer.disconnect()
  }, [visibleCategoryIds.join('|'), loading])

  function scrollToCategory(categoryId: string) {
    setActiveCategory(categoryId)
    sectionRefs.current[categoryId]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function openWaiterModal(reason: WaiterReason | null = null, note = '') {
    setSelectedItem(null)
    setTableOrRoom('')
    setWaiterReason(reason)
    setWaiterNote(note)
    setWaiterError(null)
    setSubmittedCallId(null)
    setWaiterModalOpen(true)
  }

  function closeWaiterModal() {
    if (submittingCall) return
    setWaiterModalOpen(false)
    setWaiterError(null)
    setSubmittedCallId(null)
  }

  async function handleWaiterSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!tableOrRoom.trim() || !waiterReason || submittingCall) return

    setSubmittingCall(true)
    setWaiterError(null)
    try {
      const callId = await createWaiterCall({
        tableOrRoom: tableOrRoom.trim(),
        reason: waiterReason,
        note: waiterNote.trim(),
      })
      setSubmittedCallId(callId)
    } catch (reason) {
      console.error('[waiter-call] Failed to submit request:', reason)
      setWaiterError(reason instanceof Error ? reason.message : 'We could not send your request. Please try again.')
    } finally {
      setSubmittingCall(false)
    }
  }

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

      <section className="mx-auto max-w-7xl px-5 pb-28 sm:px-8 sm:pb-20 lg:px-12">
        <div className="sticky top-0 z-20 -mx-5 border-b border-[#e7e2d6] bg-[#f5f3ec]/95 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 sm:py-4 lg:-mx-12 lg:px-12">
          <div className="flex items-center gap-2.5">
            <div className="relative min-w-0 flex-1">
              <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b8b7e]" />
              <input type="text" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search menu..." className="h-11 w-full rounded-xl border border-[#e2ddcf] bg-white pl-10 pr-9 text-sm text-[#1b352b] outline-none transition placeholder:text-[#a09d91] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" />
              {search && <button type="button" onClick={() => setSearch('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-[#77786e] hover:bg-[#f0eee7]"><X size={14} /></button>}
            </div>
            <button type="button" onClick={() => setShowFilters((value) => !value)} aria-expanded={showFilters} aria-label="Toggle dietary filters" className={\`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition sm:px-4 sm:text-sm \${showFilters || activeDiet ? 'border-[#244d3a] bg-[#e8eee7] text-[#244d3a]' : 'border-[#e2ddcf] bg-white text-[#526056]'}\`}>
              <SlidersHorizontal size={15} /> <span>Filters</span>{activeDiet && <span className="size-1.5 rounded-full bg-[#b98737]" />}
            </button>
          </div>
          <div className={\`\${showFilters ? 'flex' : 'hidden'} mt-3 flex-wrap gap-2\`}>
            {dietaryFilters.map((filter) => (
              <button key={filter.value} type="button" onClick={() => setActiveDiet((current) => current === filter.value ? null : filter.value)} className={\`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition \${activeDiet === filter.value ? 'border-[#52745a] bg-[#e6eee5] text-[#244d3a]' : 'border-[#e3deD2] bg-white/60 text-[#72766d] hover:border-[#bda36f]'}\`}>
                {activeDiet === filter.value ? <Check size={13} /> : <Leaf size={13} />}{filter.label}
              </button>
            ))}
            {activeDiet && <button type="button" onClick={() => setActiveDiet(null)} className="px-2 text-xs text-[#8c6a35] underline underline-offset-2">Clear filter</button>}
          </div>
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categorySections.map((category) => (
              <button key={category.id} type="button" onClick={() => scrollToCategory(category.id)} aria-current={activeCategory === category.id ? 'location' : undefined} className={\`shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold transition \${activeCategory === category.id ? 'bg-[#173f30] text-[#f4d38b] shadow-sm' : 'border border-[#e3deD2] bg-white/70 text-[#666d63] hover:border-[#bda36f] hover:text-[#173f30]'}\`}>{category.name}</button>
            ))}
            {categorySections.length === 0 && <span className="px-1 py-2 text-xs text-[#858579]">Categories will appear here.</span>}
          </div>
        </div>

        {error && <div role="alert" className="mt-8 flex items-start gap-3 rounded-xl border border-[#e6c7a5] bg-[#fff8ed] p-4 text-sm text-[#80572c]"><AlertCircle size={18} className="mt-0.5 shrink-0" /><div><p className="font-semibold">We couldn’t load the menu</p><p className="mt-1 break-words text-xs leading-5">{error}</p><p className="mt-2 text-xs">Check your Firebase configuration and Firestore read permissions.</p></div></div>}

        <div className="flex items-end justify-between gap-4 pb-2 pt-8 sm:pt-10">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a27b3d]">Explore our menu</p><h2 className="mt-1 font-serif text-3xl text-[#183d2f] sm:text-4xl">Made with care.</h2></div>
          <p className="pb-1 text-xs text-[#858579]">{loading ? 'Loading menu…' : \`\${matchingItems.length} \${matchingItems.length === 1 ? 'dish' : 'dishes'}\`}</p>
        </div>

        {loading ? (
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
            {Array.from({ length: 6 }, (_, index) => <div key={index} className="flex min-h-[142px] overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white sm:block"><div className="h-auto w-[34%] min-w-[108px] animate-pulse bg-[#e8e5dc] sm:aspect-[5/3] sm:w-full" /><div className="flex-1 space-y-3 p-4"><div className="h-4 w-2/3 animate-pulse rounded bg-[#e8e5dc]" /><div className="h-3 w-full animate-pulse rounded bg-[#efede7]" /><div className="h-3 w-1/2 animate-pulse rounded bg-[#efede7]" /></div></div>)}
          </div>
        ) : categorySections.length > 0 ? (
          <div className="space-y-9 sm:space-y-12">
            {categorySections.map((section) => (
              <section
                key={section.id}
                id={\`menu-section-\${section.id}\`}
                data-category-section={section.id}
                ref={(node) => { sectionRefs.current[section.id] = node }}
                className="scroll-mt-36"
              >
                <div className="mb-4 flex items-end justify-between gap-3 border-b border-[#e5dfd2] pb-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a27b3d]">From our kitchen</p>
                    <h3 className="mt-1 font-serif text-2xl text-[#183d2f] sm:text-3xl">{section.name}</h3>
                  </div>
                  <span className="shrink-0 pb-1 text-xs text-[#858579]">{section.items.length} {section.items.length === 1 ? 'dish' : 'dishes'}</span>
                </div>
                <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">
                  {section.items.map((item) => <DishCard key={item.id} item={item} onSelect={setSelectedItem} />)}
                </div>
              </section>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d9d3c5] bg-white/60 px-6 py-16 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#e9eee7] text-[#52745a]"><Search size={20} /></span>
            <h3 className="mt-4 font-serif text-2xl text-[#183d2f]">Nothing on the menu yet</h3>
            <p className="mt-2 text-sm text-[#858579]">{search || activeDiet ? 'Try changing your search or filters.' : 'There are no available dishes right now.'}</p>
            {(search || activeDiet) && <button type="button" onClick={() => { setSearch(''); setActiveDiet(null) }} className="mt-5 text-xs font-semibold text-[#936a2b] underline underline-offset-4">Clear filters</button>}
          </div>
        )}

        <footer className="mt-16 flex flex-col items-center border-t border-[#e3deD2] pt-8 text-center">
          <span className="grid size-9 place-items-center rounded-xl bg-[#173f30] text-[#e5bd70]"><UtensilsCrossed size={16} /></span>
          <p className="mt-3 text-xs font-semibold tracking-[0.16em] text-[#244d3a]">GRAND ADDIS HOTEL & SUITES</p>
          <p className="mt-1 text-[11px] text-[#929084]">Thoughtfully simple dining.</p>
        </footer>
      </section>

      <button type="button" onClick={() => openWaiterModal()} className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] shadow-[0_8px_28px_rgba(18,48,35,0.28)] transition hover:bg-[#22523d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c99a42] sm:bottom-7 sm:right-8">
        <Bell size={17} /> Call waiter
      </button>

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
              <button type="button" onClick={() => openWaiterModal('order', 'Interested in ordering this ' + selectedItem.name)} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] transition hover:bg-[#22523d]"><Bell size={16} /> Call waiter to order</button>
            </div>
          </section>
        </div>
      )}

      {waiterModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#10251d]/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={closeWaiterModal}>
          <section role="dialog" aria-modal="true" aria-labelledby="waiter-title" className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#fbfaf6] p-5 shadow-2xl sm:rounded-3xl sm:p-7" onClick={(event) => event.stopPropagation()}>
            {submittedCallId ? (
              <div className="py-8 text-center">
                <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e7efe6] text-[#2f6845]"><CheckCircle2 size={32} /></span>
                <h2 className="mt-5 font-serif text-3xl text-[#183d2f]">Request sent</h2>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#77786e]">Your request has been sent to the hotel team. A waiter will assist you shortly.</p>
                <button type="button" onClick={closeWaiterModal} className="mt-7 w-full rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] hover:bg-[#22523d]">Done</button>
              </div>
            ) : (
              <>
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a27b3d]">Guest assistance</p><h2 id="waiter-title" className="mt-1 font-serif text-3xl text-[#183d2f]">Call a waiter</h2><p className="mt-2 text-sm leading-6 text-[#77786e]">Let us know where you are and how we can help.</p></div>
                  <button type="button" onClick={closeWaiterModal} disabled={submittingCall} aria-label="Close waiter request" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#efede6] text-[#526056] hover:bg-[#e5e1d7] disabled:opacity-50"><X size={18} /></button>
                </div>
                <form onSubmit={handleWaiterSubmit} className="space-y-5">
                  <div>
                    <label htmlFor="table-or-room" className="mb-2 block text-sm font-semibold text-[#244333]">Table / Suite number <span className="text-[#a45d3d]">*</span></label>
                    <input id="table-or-room" type="text" required value={tableOrRoom} onChange={(event) => setTableOrRoom(event.target.value)} placeholder="Enter your table or suite number" className="h-12 w-full rounded-xl border border-[#e2ddcf] bg-white px-4 text-sm text-[#1b352b] outline-none placeholder:text-[#aaa597] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" />
                  </div>
                  <fieldset>
                    <legend className="mb-3 text-sm font-semibold text-[#244333]">Reason for calling <span className="text-[#a45d3d]">*</span></legend>
                    <div className="grid grid-cols-2 gap-2.5">
                      {waiterReasons.map((reason) => (
                        <button key={reason.value} type="button" aria-pressed={waiterReason === reason.value} onClick={() => setWaiterReason(reason.value)} className={`rounded-xl border p-3 text-left transition ${waiterReason === reason.value ? 'border-[#315d43] bg-[#e8efe7] ring-1 ring-[#315d43]/20' : 'border-[#e5e0d5] bg-white hover:border-[#c5a66b]'}`}>
                          <span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-[#244333]">{reason.label}</span><span className={`grid size-4 place-items-center rounded-full border ${waiterReason === reason.value ? 'border-[#315d43] bg-[#315d43] text-white' : 'border-[#c9c5b9] bg-white'}`}>{waiterReason === reason.value && <Check size={11} />}</span></span>
                          <span className="mt-1 block text-[11px] text-[#858579]">{reason.description}</span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                  <div>
                    <label htmlFor="waiter-note" className="mb-2 block text-sm font-semibold text-[#244333]">Additional information <span className="font-normal text-[#8b8b7e]">(optional)</span></label>
                    <textarea id="waiter-note" rows={3} value={waiterNote} onChange={(event) => setWaiterNote(event.target.value)} placeholder="Add any details that may help us..." className="w-full resize-y rounded-xl border border-[#e2ddcf] bg-white px-4 py-3 text-sm leading-6 text-[#1b352b] outline-none placeholder:text-[#aaa597] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" />
                  </div>
                  {waiterError && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[#e6c7a5] bg-[#fff8ed] p-3 text-xs leading-5 text-[#80572c]"><AlertCircle size={16} className="mt-0.5 shrink-0" />{waiterError}</div>}
                  <button type="submit" disabled={!tableOrRoom.trim() || !waiterReason || submittingCall} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] transition hover:bg-[#22523d] disabled:cursor-not-allowed disabled:opacity-50">
                    {submittingCall ? <><LoaderCircle size={17} className="animate-spin" /> Sending request…</> : <><Bell size={16} /> Send request</>}
                  </button>
                  <p className="text-center text-[11px] text-[#929084]">Please provide your table or suite number so our team can find you.</p>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
