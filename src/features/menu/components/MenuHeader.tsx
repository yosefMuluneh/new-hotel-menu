import { UtensilsCrossed } from 'lucide-react'

export function MenuHeader() {
  return (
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
  )
}