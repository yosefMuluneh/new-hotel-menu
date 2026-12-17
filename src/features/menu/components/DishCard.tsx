import { Clock3, Flame, UtensilsCrossed } from 'lucide-react'
import type { MenuItem } from '../../../lib/menu'

function formatPrice(price: number, currency?: string) {
  return price.toLocaleString('en-ET') + ' ' + (currency || 'Br')
}

type DishCardProps = {
  item: MenuItem
  onSelect: (item: MenuItem) => void
}

export function DishCard({ item, onSelect }: DishCardProps) {
  return (
    <button type="button" onClick={() => onSelect(item)} className="group flex min-h-[142px] w-full overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white text-left shadow-[0_3px_14px_rgba(18,48,35,0.035)] transition duration-200 hover:-translate-y-0.5 hover:border-[#c99a42]/60 hover:shadow-[0_14px_35px_rgba(18,48,35,0.11)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c99a42] sm:block sm:min-h-0">
      <div className="relative w-[34%] min-w-[108px] max-w-[132px] shrink-0 self-stretch overflow-hidden bg-[#e9e6dc] sm:h-auto sm:aspect-[5/3] sm:w-full sm:max-w-none">
        {item.imageUrl ? <img src={item.imageUrl} alt={item.name} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105 sm:static" onError={(event) => { event.currentTarget.style.display = 'none' }} /> : <div className="absolute inset-0 grid place-items-center text-[#9b9b87] sm:static sm:h-full"><UtensilsCrossed size={27} strokeWidth={1.3} /></div>}
        {item.isPopular && <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-[#173f30] px-2 py-1 text-[8px] font-semibold uppercase tracking-[0.08em] text-[#f4d38b] sm:left-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-[10px]"><Flame size={10} /> Popular</span>}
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