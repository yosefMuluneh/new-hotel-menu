import { Check, Leaf, Search, SlidersHorizontal, X } from 'lucide-react'

const dietaryFilters = [
  { value: 'vegetarian', label: 'Vegetarian' },
  { value: 'vegan', label: 'Vegan' },
  { value: 'gluten-free', label: 'Gluten free' },
  { value: 'dairy-free', label: 'Dairy free' },
]

type CategoryTab = { id: string; name: string }
type Props = {
  search: string
  onSearchChange: (value: string) => void
  activeDiet: string | null
  onDietChange: (value: string | null) => void
  showFilters: boolean
  onToggleFilters: () => void
  categories: CategoryTab[]
  activeCategory: string
  onCategorySelect: (id: string) => void
}

export function MenuToolbar({ search, onSearchChange, activeDiet, onDietChange, showFilters, onToggleFilters, categories, activeCategory, onCategorySelect }: Props) {
  return (
    <div className="sticky top-0 z-20 -mx-5 border-b border-[#e7e2d6] bg-[#f5f3ec]/95 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8 sm:py-4 lg:-mx-12 lg:px-12">
      <div className="flex items-center gap-2.5">
        <div className="relative min-w-0 flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8b8b7e]" />
          <input type="text" value={search} onChange={(event) => onSearchChange(event.target.value)} placeholder="Search menu..." className="h-11 w-full rounded-xl border border-[#e2ddcf] bg-white pl-10 pr-9 text-sm text-[#1b352b] outline-none transition placeholder:text-[#a09d91] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" />
          {search && <button type="button" onClick={() => onSearchChange('')} aria-label="Clear search" className="absolute right-2.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-[#77786e] hover:bg-[#f0eee7]"><X size={14} /></button>}
        </div>
        <button type="button" onClick={onToggleFilters} aria-expanded={showFilters} aria-label="Toggle dietary filters" className={`inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition sm:px-4 sm:text-sm ${showFilters || activeDiet ? 'border-[#244d3a] bg-[#e8eee7] text-[#244d3a]' : 'border-[#e2ddcf] bg-white text-[#526056]'}`}>
          <SlidersHorizontal size={15} /><span>Filters</span>{activeDiet && <span className="size-1.5 rounded-full bg-[#b98737]" />}
        </button>
      </div>
      <div className={`${showFilters ? 'flex' : 'hidden'} mt-3 flex-wrap gap-2`}>
        {dietaryFilters.map((filter) => <button key={filter.value} type="button" onClick={() => onDietChange(activeDiet === filter.value ? null : filter.value)} className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs transition ${activeDiet === filter.value ? 'border-[#52745a] bg-[#e6eee5] text-[#244d3a]' : 'border-[#e3deD2] bg-white/60 text-[#72766d] hover:border-[#bda36f]'}`}>{activeDiet === filter.value ? <Check size={13} /> : <Leaf size={13} />}{filter.label}</button>)}
        {activeDiet && <button type="button" onClick={() => onDietChange(null)} className="px-2 text-xs text-[#8c6a35] underline underline-offset-2">Clear filter</button>}
      </div>
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {categories.map((category) => <button key={category.id} type="button" onClick={() => onCategorySelect(category.id)} aria-current={activeCategory === category.id ? 'location' : undefined} className={`shrink-0 rounded-full px-4 py-2.5 text-xs font-semibold transition ${activeCategory === category.id ? 'bg-[#173f30] text-[#f4d38b] shadow-sm' : 'border border-[#e3deD2] bg-white/70 text-[#666d63] hover:border-[#bda36f] hover:text-[#173f30]'}`}>{category.name}</button>)}
        {categories.length === 0 && <span className="px-1 py-2 text-xs text-[#858579]">Categories will appear here.</span>}
      </div>
    </div>
  )
}