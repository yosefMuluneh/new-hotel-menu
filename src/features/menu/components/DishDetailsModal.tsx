import { Bell, Leaf, X } from 'lucide-react'
import type { MenuItem } from '../../../lib/menu'
import type { WaiterReason } from '../../../lib/waiterCalls'

type Props = { item: MenuItem | null; onClose: () => void; onCallWaiter: (reason: WaiterReason, note: string) => void }

function formatPrice(price: number, currency?: string) {
  return price.toLocaleString('en-ET') + ' ' + (currency || 'Br')
}

export function DishDetailsModal({ item, onClose, onCallWaiter }: Props) {
  if (!item) return null
  return <div className="fixed inset-0 z-50 flex items-end justify-center bg-[#10251d]/70 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={onClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="dish-title" className="relative max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-t-3xl bg-[#fbfaf6] shadow-2xl sm:rounded-3xl" onClick={(event) => event.stopPropagation()}>
      <button type="button" onClick={onClose} aria-label="Close dish details" className="absolute right-4 top-4 z-10 grid size-9 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm"><X size={18} /></button>
      <div className="aspect-[16/9] bg-[#e9e6dc]">{item.imageUrl && <img src={item.imageUrl} alt={item.name} className="h-full w-full object-cover" />}</div>
      <div className="p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4"><div><h2 id="dish-title" className="font-serif text-3xl text-[#183d2f]">{item.name}</h2>{item.nameAmharic && <p className="mt-1 text-sm text-[#89877c]" lang="am">{item.nameAmharic}</p>}</div><p className="shrink-0 pt-1 text-lg font-semibold text-[#9a6c22]">{formatPrice(item.price, item.currency)}</p></div>
        {item.description && <p className="mt-5 text-sm leading-7 text-[#6f7168]">{item.description}</p>}
        {item.portion && <p className="mt-4 text-xs text-[#77786e]">Portion: <span className="font-medium text-[#244d3a]">{item.portion}</span></p>}
        <div className="mt-5 flex flex-wrap gap-2">{item.dietary?.map((tag) => <span key={tag} className="inline-flex items-center gap-1.5 rounded-full bg-[#e9eee7] px-3 py-1.5 text-xs text-[#41644c]"><Leaf size={12} />{tag.replace('-', ' ')}</span>)}</div>
        <button type="button" onClick={() => onCallWaiter('order', 'Interested in ordering this ' + item.name)} className="mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] transition hover:bg-[#22523d]"><Bell size={16} /> Call waiter to order</button>
      </div>
    </section>
  </div>
}