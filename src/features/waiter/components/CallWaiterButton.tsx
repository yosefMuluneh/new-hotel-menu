import { Bell } from 'lucide-react'

type Props = { onClick: () => void }

export function CallWaiterButton({ onClick }: Props) {
  return <button type="button" onClick={onClick} className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] shadow-[0_8px_28px_rgba(18,48,35,0.28)] transition hover:bg-[#22523d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c99a42] sm:bottom-7 sm:right-8"><Bell size={17} /> Call waiter</button>
}