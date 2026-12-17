import { useMemo, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Pencil, Plus, Search, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import type { MenuItem } from '../../../lib/menu'
import { useManagerMenu } from '../hooks/useManagerMenu'
import { removeMenuItem, reorderMenuItems, saveMenuItem } from '../services/managerData'
import { MenuItemEditor } from '../components/MenuItemEditor'
import { ConfirmDialog } from '../components/ConfirmDialog'

export function MenuManagementPage() {
  const { categories, items, loading, error } = useManagerMenu()
  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [editing, setEditing] = useState<MenuItem | null>(null)
  const [editorOpen, setEditorOpen] = useState(false)
  const [deleting, setDeleting] = useState<MenuItem | null>(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')

  const filtered = useMemo(() => items.filter((item) =>
    (categoryFilter === 'all' || item.categoryId === categoryFilter) &&
    [item.name, item.nameAmharic, item.description].some((value) => value?.toLowerCase().includes(search.toLowerCase()))
  ), [items, categoryFilter, search])

  async function toggle(item: MenuItem, key: 'isAvailable' | 'isPopular') {
    try { await saveMenuItem({ ...item, [key]: !item[key] }, item.id) }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Could not update dish.') }
  }

  async function move(item: MenuItem, direction: -1 | 1) {
    const group = items.filter((entry) => entry.categoryId === item.categoryId)
      .sort((a, b) => (a.order ?? 999999) - (b.order ?? 999999))
    const index = group.findIndex((entry) => entry.id === item.id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= group.length) return
    ;[group[index], group[target]] = [group[target], group[index]]
    try { await reorderMenuItems(group); setNotice('Dish order updated.') }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Could not reorder dishes.') }
  }

  async function confirmDelete() {
    if (!deleting) return
    setBusy(true)
    try { await removeMenuItem(deleting); setDeleting(null); setNotice('Dish deleted.') }
    catch (reason) { setNotice(reason instanceof Error ? reason.message : 'Could not delete dish.') }
    finally { setBusy(false) }
  }

  return <div>
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a27b3d]">Food and drinks</p><h1 className="mt-1 font-serif text-3xl text-[#183d2f]">Menu items</h1><p className="mt-2 text-sm text-[#77786e]">Create, update and control dish availability.</p></div>
      <button onClick={() => { setEditing(null); setEditorOpen(true) }} className="inline-flex items-center gap-2 rounded-xl bg-[#173f30] px-4 py-3 text-sm font-semibold text-[#f4d38b]"><Plus size={16}/>Add dish</button>
    </div>
    {notice && <p className="mb-4 rounded-xl bg-[#e8eee7] p-3 text-sm text-[#315d43]">{notice}</p>}
    {error && <p className="mb-4 text-sm text-red-700">{error}</p>}
    <div className="mb-4 grid gap-2 sm:grid-cols-[1fr_220px]">
      <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999487]"/><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search dishes…" className="h-11 w-full rounded-xl border border-[#e2ddcf] bg-white pl-10 pr-3 text-sm outline-none focus:border-[#b68a42]"/></div>
      <label className="relative block"><span className="sr-only">Filter by category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)} className="h-11 w-full appearance-none rounded-xl border border-[#e2ddcf] bg-white pl-3 pr-10 text-sm text-[#244333] outline-none transition focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15"><option value="all">All categories</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select><ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8b7956]"/></label>
    </div>
    <div className="overflow-hidden rounded-2xl border border-[#e6e1d5] bg-white">
      {loading ? <p className="p-8 text-sm text-[#77786e]">Loading menu items…</p> : filtered.length === 0 ? <p className="p-8 text-center text-sm text-[#77786e]">No dishes match your search.</p> : filtered.map((item) => {
        const group = items.filter((entry) => entry.categoryId === item.categoryId).sort((a, b) => (a.order ?? 999999) - (b.order ?? 999999))
        const position = group.findIndex((entry) => entry.id === item.id)
        return <div key={item.id} className="flex flex-wrap items-center gap-3 border-b border-[#eeeae1] p-3 last:border-0 sm:p-4">
          <div className="size-14 shrink-0 overflow-hidden rounded-xl bg-[#f0eee7]">{item.imageUrl && <img src={item.imageUrl} alt="" className="h-full w-full object-cover"/>}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold text-[#244333]">{item.name}</p><p className="mt-1 text-xs text-[#929084]">{categories.find((category) => category.id === item.categoryId)?.name || 'More…'} · {item.price.toLocaleString()} {item.currency || 'Br'}</p><div className="mt-1 flex gap-2 text-[10px]"><span className={item.isAvailable === false ? 'text-[#9a4938]' : 'text-[#39704b]'}>{item.isAvailable === false ? 'Unavailable' : 'Available'}</span>{item.isPopular && <span className="text-[#9a6c22]">Popular</span>}</div></div>
          <div className="flex items-center gap-1">
            <button title="Move dish up" disabled={position === 0} onClick={() => void move(item, -1)} className="grid size-9 place-items-center rounded-lg border border-[#e7e2d6] disabled:opacity-30"><ArrowUp size={14}/></button>
            <button title="Move dish down" disabled={position === group.length - 1} onClick={() => void move(item, 1)} className="grid size-9 place-items-center rounded-lg border border-[#e7e2d6] disabled:opacity-30"><ArrowDown size={14}/></button>
            <button title={item.isAvailable === false ? 'Make available' : 'Mark unavailable'} onClick={() => void toggle(item, 'isAvailable')} className="grid size-9 place-items-center rounded-lg border border-[#e7e2d6] text-[#315d43]">{item.isAvailable === false ? <ToggleLeft size={18}/> : <ToggleRight size={18}/>}</button>
            <button title="Toggle popular" onClick={() => void toggle(item, 'isPopular')} className={`rounded-lg border px-2.5 py-2 text-[10px] ${item.isPopular ? 'border-[#e2c78f] bg-[#fff6e6] text-[#95641f]' : 'border-[#e7e2d6] text-[#77786e]'}`}>Popular</button>
            <button title="Edit dish" onClick={() => { setEditing(item); setEditorOpen(true) }} className="grid size-9 place-items-center rounded-lg border border-[#e7e2d6] text-[#315d43]"><Pencil size={15}/></button>
            <button title="Delete dish" onClick={() => setDeleting(item)} className="grid size-9 place-items-center rounded-lg border border-[#eadbd6] text-[#9a4938]"><Trash2 size={15}/></button>
          </div>
        </div>
      })}
    </div>
    <MenuItemEditor open={editorOpen} item={editing} categories={categories} onClose={() => setEditorOpen(false)} onSave={saveMenuItem}/>
    <ConfirmDialog open={Boolean(deleting)} title="Delete this dish?" message={`“${deleting?.name || 'This dish'}” will be permanently removed from the public menu.`} busy={busy} onCancel={() => setDeleting(null)} onConfirm={() => void confirmDelete()}/>
  </div>
}
