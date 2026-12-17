import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Utensils, Tags, BellRing, Settings, LogOut, ExternalLink, Menu as MenuIcon } from 'lucide-react'
import { useState } from 'react'
import { useManagerAuth } from '../auth/ManagerAuthProvider'
const links = [
  { to:'/manager', label:'Overview', icon:LayoutDashboard, end:true },
  { to:'/manager/menu', label:'Menu items', icon:Utensils },
  { to:'/manager/categories', label:'Categories', icon:Tags },
  { to:'/manager/requests', label:'Waiter requests', icon:BellRing },
  { to:'/manager/settings', label:'Hotel settings', icon:Settings },
]
export function ManagerLayout() {
  const { logout } = useManagerAuth(), navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  async function handleLogout() { await logout(); navigate('/manager/login', { replace:true }) }
  const nav = <nav className="space-y-1">{links.map(({to,label,icon:Icon,end}) => <NavLink key={to} to={to} end={end} onClick={()=>setMobileOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${isActive?'bg-[#e7eee6] text-[#1d4b36]':'text-[#68736a] hover:bg-[#f2f1eb] hover:text-[#1d4b36]'}`}><Icon size={18}/>{label}</NavLink>)}</nav>
  return <div className="min-h-screen bg-[#f5f3ec] text-[#1b352b]">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] overflow-y-auto border-r border-[#e7e2d6] bg-white px-5 py-7 lg:block"><a href="/" className="font-serif text-xl text-[#173f30]">Grand Addis</a><p className="mb-8 mt-1 text-[10px] uppercase tracking-[.2em] text-[#9a7b48]">Manager workspace</p>{nav}<button onClick={handleLogout} className="mt-10 flex items-center gap-3 px-3 py-2 text-sm text-[#8a6253]"><LogOut size={17}/>Sign out</button></aside>
    <div className="min-w-0 lg:ml-[250px]"><header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#e7e2d6] bg-white/95 px-4 backdrop-blur sm:px-7"><div className="flex items-center gap-3"><button className="grid size-9 place-items-center rounded-lg border border-[#e7e2d6] lg:hidden" onClick={()=>setMobileOpen(!mobileOpen)} aria-label="Toggle navigation"><MenuIcon size={18}/></button><span className="font-semibold text-[#214533]">Manager workspace</span></div><a href="/" className="inline-flex items-center gap-1 text-xs text-[#77786e] hover:text-[#244d3a]"><ExternalLink size={14}/>View menu</a></header>
    {mobileOpen && <div className="fixed inset-0 z-40 bg-black/30 lg:hidden" onClick={()=>setMobileOpen(false)}><aside className="h-full w-72 bg-white p-5 shadow-xl" onClick={(e)=>e.stopPropagation()}><p className="mb-6 font-serif text-xl text-[#173f30]">Grand Addis</p>{nav}<button onClick={handleLogout} className="mt-8 flex items-center gap-3 px-3 py-2 text-sm text-[#8a6253]"><LogOut size={17}/>Sign out</button></aside></div>}
    <main className="mx-auto max-w-7xl p-4 sm:p-7 lg:p-9"><Outlet/></main></div>
  </div>
}
