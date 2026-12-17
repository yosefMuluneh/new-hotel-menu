import { useEffect, useMemo, useRef, useState } from 'react'
import { AlertCircle, UtensilsCrossed } from 'lucide-react'
import { useMenuData, type MenuItem } from '../../../lib/menu'
import type { WaiterReason } from '../../../lib/waiterCalls'
import { MenuHeader } from '../components/MenuHeader'
import { MenuToolbar } from '../components/MenuToolbar'
import { MenuSections, type MenuSection } from '../components/MenuSections'
import { DishDetailsModal } from '../components/DishDetailsModal'
import { CallWaiterButton } from '../../waiter/components/CallWaiterButton'
import { CallWaiterModal } from '../../waiter/components/CallWaiterModal'

export default function MenuPage() {
  const { categories, menuItems, loading, error } = useMenuData()
  const [activeCategory, setActiveCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [activeDiet, setActiveDiet] = useState<string | null>(null)
  const [showFilters, setShowFilters] = useState(false)
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null)
  const [waiterModalOpen, setWaiterModalOpen] = useState(false)
  const [waiterInitialReason, setWaiterInitialReason] = useState<WaiterReason | null>(null)
  const [waiterInitialNote, setWaiterInitialNote] = useState('')

  const availableItems = useMemo(() => menuItems.filter((item) => item.isAvailable !== false), [menuItems])
  const categoryIds = useMemo(() => new Set(categories.map((category) => category.id)), [categories])
  const hasUncategorisedItems = availableItems.some((item) => !categoryIds.has(item.categoryId))
  const searchTerm = search.trim().toLocaleLowerCase()

  const matchingItems = useMemo(() => availableItems.filter((item) => {
    const matchesSearch = !searchTerm || [item.name, item.nameAmharic, item.description].some((value) => value?.toLocaleLowerCase().includes(searchTerm))
    const matchesDiet = !activeDiet || item.dietary?.includes(activeDiet)
    return matchesSearch && matchesDiet
  }), [availableItems, searchTerm, activeDiet])

  const categorySections = useMemo<MenuSection[]>(() => {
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
  const visibleCategoryKey = visibleCategoryIds.join('|')

  useEffect(() => {
    if (!visibleCategoryIds.length) {
      setActiveCategory('')
      return
    }
    if (!visibleCategoryIds.includes(activeCategory)) setActiveCategory(visibleCategoryIds[0])
  }, [activeCategory, visibleCategoryKey])

  useEffect(() => {
    const nodes = Object.entries(sectionRefs.current).filter(([id, node]) => visibleCategoryIds.includes(id) && node)
    if (!nodes.length) return
    const observer = new IntersectionObserver((entries) => {
      const candidates = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      const nextId = candidates[0] && (candidates[0].target as HTMLElement).dataset.categorySection
      if (nextId) setActiveCategory(nextId)
    }, { rootMargin: '-155px 0px -65% 0px', threshold: 0 })
    nodes.forEach(([, node]) => node && observer.observe(node))
    return () => observer.disconnect()
  }, [visibleCategoryKey, loading])

  function scrollToCategory(categoryId: string) {
    setActiveCategory(categoryId)
    sectionRefs.current[categoryId]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  function openWaiterModal(reason: WaiterReason | null = null, note = '') {
    setSelectedItem(null)
    setWaiterInitialReason(reason)
    setWaiterInitialNote(note)
    setWaiterModalOpen(true)
  }

  function closeWaiterModal() {
    setWaiterModalOpen(false)
    setWaiterInitialReason(null)
    setWaiterInitialNote('')
  }

  return (
    <main className="min-h-screen bg-[#f5f3ec] text-[#1b352b]">
      <MenuHeader />
      <section className="mx-auto max-w-7xl px-5 pb-28 sm:px-8 sm:pb-20 lg:px-12">
        <MenuToolbar
          search={search}
          onSearchChange={setSearch}
          activeDiet={activeDiet}
          onDietChange={setActiveDiet}
          showFilters={showFilters}
          onToggleFilters={() => setShowFilters((value) => !value)}
          categories={categorySections.map(({ id, name }) => ({ id, name }))}
          activeCategory={activeCategory}
          onCategorySelect={scrollToCategory}
        />

        {error && <div role="alert" className="mt-8 flex items-start gap-3 rounded-xl border border-[#e6c7a5] bg-[#fff8ed] p-4 text-sm text-[#80572c]"><AlertCircle size={18} className="mt-0.5 shrink-0" /><div><p className="font-semibold">We couldn’t load the menu</p><p className="mt-1 break-words text-xs leading-5">{error}</p><p className="mt-2 text-xs">Check your Firebase configuration and Firestore read permissions.</p></div></div>}

        <div className="flex items-end justify-between gap-4 pb-2 pt-8 sm:pt-10">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#a27b3d]">Explore our menu</p><h2 className="mt-1 font-serif text-3xl text-[#183d2f] sm:text-4xl">Made with care.</h2></div>
          <p className="pb-1 text-xs text-[#858579]">{loading ? 'Loading menu…' : `${matchingItems.length} ${matchingItems.length === 1 ? 'dish' : 'dishes'}`}</p>
        </div>

        <MenuSections
          sections={categorySections}
          loading={loading}
          searchActive={Boolean(search.trim())}
          activeDiet={Boolean(activeDiet)}
          onClearFilters={() => { setSearch(''); setActiveDiet(null) }}
          onSelectDish={setSelectedItem}
          sectionRefs={sectionRefs}
        />

        <footer className="mt-16 flex flex-col items-center border-t border-[#e3deD2] pt-8 text-center">
          <span className="grid size-9 place-items-center rounded-xl bg-[#173f30] text-[#e5bd70]"><UtensilsCrossed size={16} /></span>
          <p className="mt-3 text-xs font-semibold tracking-[0.16em] text-[#244d3a]">GRAND ADDIS HOTEL & SUITES</p>
          <div className="mt-1 flex items-center gap-2 text-[11px] text-[#929084]"><span>Thoughtfully simple dining.</span><span aria-hidden="true">·</span><a href="/manager/login" className="text-[#a39d8d] underline-offset-2 transition hover:text-[#8c6a35] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-[#b68a42]">Staff</a></div>
        </footer>
      </section>

      <CallWaiterButton onClick={() => openWaiterModal()} />
      <DishDetailsModal item={selectedItem} onClose={() => setSelectedItem(null)} onCallWaiter={openWaiterModal} />
      <CallWaiterModal open={waiterModalOpen} initialReason={waiterInitialReason} initialNote={waiterInitialNote} onClose={closeWaiterModal} />
    </main>
  )
}