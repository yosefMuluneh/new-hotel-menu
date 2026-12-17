import { Search } from 'lucide-react'
import type { MutableRefObject } from 'react'
import type { MenuItem } from '../../../lib/menu'
import { DishCard } from './DishCard'

export type MenuSection = { id: string; name: string; items: MenuItem[] }

type Props = {
  sections: MenuSection[]
  loading: boolean
  searchActive: boolean
  activeDiet: boolean
  onClearFilters: () => void
  onSelectDish: (item: MenuItem) => void
  sectionRefs: MutableRefObject<Record<string, HTMLElement | null>>
}

export function MenuSections({ sections, loading, searchActive, activeDiet, onClearFilters, onSelectDish, sectionRefs }: Props) {
  if (loading) {
    return <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">{Array.from({ length: 6 }, (_, index) => <div key={index} className="flex min-h-[142px] overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white sm:block"><div className="h-auto w-[34%] min-w-[108px] animate-pulse bg-[#e8e5dc] sm:aspect-[5/3] sm:w-full" /><div className="flex-1 space-y-3 p-4"><div className="h-4 w-2/3 animate-pulse rounded bg-[#e8e5dc]" /><div className="h-3 w-full animate-pulse rounded bg-[#efede7]" /><div className="h-3 w-1/2 animate-pulse rounded bg-[#efede7]" /></div></div>)}</div>
  }

  if (!sections.length) {
    return <div className="rounded-2xl border border-dashed border-[#d9d3c5] bg-white/60 px-6 py-16 text-center">
      <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#e9eee7] text-[#52745a]"><Search size={20} /></span>
      <h3 className="mt-4 font-serif text-2xl text-[#183d2f]">Nothing on the menu yet</h3>
      <p className="mt-2 text-sm text-[#858579]">{searchActive || activeDiet ? 'Try changing your search or filters.' : 'There are no available dishes right now.'}</p>
      {(searchActive || activeDiet) && <button type="button" onClick={onClearFilters} className="mt-5 text-xs font-semibold text-[#936a2b] underline underline-offset-4">Clear filters</button>}
    </div>
  }

  return <div className="space-y-9 sm:space-y-12">
    {sections.map((section) => <section key={section.id} id={`menu-section-${section.id}`} data-category-section={section.id} ref={(node) => { sectionRefs.current[section.id] = node }} className="scroll-mt-36">
      <div className="mb-4 flex items-end justify-between gap-3 border-b border-[#e5dfd2] pb-3">
        <div className="min-w-0"><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a27b3d]">From our kitchen</p><h3 className="mt-1 font-serif text-2xl text-[#183d2f] sm:text-3xl">{section.name}</h3></div>
        <span className="shrink-0 pb-1 text-xs text-[#858579]">{section.items.length} {section.items.length === 1 ? 'dish' : 'dishes'}</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-3">{section.items.map((item) => <DishCard key={item.id} item={item} onSelect={onSelectDish} />)}</div>
    </section>)}
  </div>
}