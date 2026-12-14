import { UtensilsCrossed } from 'lucide-react'
import { isFirebaseConfigured } from './lib/firebase'

export default function App() {
  return (
    <main className="min-h-screen bg-[var(--color-canvas)] px-5 py-8 text-[var(--color-ink)] sm:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl flex-col">
        <header className="flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-2xl bg-[var(--color-ink)] text-white"><UtensilsCrossed size={20} strokeWidth={1.8} /></div>
          <div><p className="text-sm font-semibold tracking-wide">HOTEL MENU</p><p className="text-xs text-[var(--color-muted)]">Digital dining experience</p></div>
        </header>
        <section className="flex flex-1 flex-col justify-center py-20">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--color-accent)]">A fresh start</p>
          <h1 className="max-w-2xl text-5xl font-semibold leading-[1.08] tracking-tight sm:text-7xl">Good food.<br />A simpler way to explore.</h1>
          <p className="mt-6 max-w-lg text-base leading-7 text-[var(--color-muted)] sm:text-lg">Your restaurant menu is being prepared. Soon you’ll be able to browse dishes, discover dietary options, and request assistance right from your table.</p>
          <div className="mt-10 flex items-center gap-3"><span className={isFirebaseConfigured ? 'size-2.5 rounded-full bg-emerald-500' : 'size-2.5 rounded-full bg-amber-500'} /><span className="text-sm text-[var(--color-muted)]">{isFirebaseConfigured ? 'Firebase configuration detected' : 'Waiting for Firebase configuration'}</span></div>
        </section>
        <footer className="border-t border-black/10 pt-5 text-xs text-[var(--color-muted)]">Thoughtfully simple dining.</footer>
      </div>
    </main>
  )
}
