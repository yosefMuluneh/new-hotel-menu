import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, Bell, Check, CheckCircle2, LoaderCircle, X } from 'lucide-react'
import { createWaiterCall, type WaiterReason } from '../../../lib/waiterCalls'

const waiterReasons: { value: WaiterReason; label: string; description: string }[] = [
  { value: 'bill', label: 'Bill', description: 'Request your bill' },
  { value: 'order', label: 'Order', description: 'Place an order' },
  { value: 'refill-water', label: 'Refill water', description: 'Request more water' },
  { value: 'urgent', label: 'Urgent', description: 'I need assistance' },
]

type Props = { open: boolean; initialReason: WaiterReason | null; initialNote: string; onClose: () => void }

export function CallWaiterModal({ open, initialReason, initialNote, onClose }: Props) {
  const [tableOrRoom, setTableOrRoom] = useState('')
  const [waiterReason, setWaiterReason] = useState<WaiterReason | null>(null)
  const [waiterNote, setWaiterNote] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    if (open) {
      setTableOrRoom('')
      setWaiterReason(initialReason)
      setWaiterNote(initialNote)
      setError(null)
      setSubmitted(false)
    }
  }, [open, initialReason, initialNote])

  if (!open) return null

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!tableOrRoom.trim() || !waiterReason || submitting) return
    setSubmitting(true)
    setError(null)
    void createWaiterCall({ tableOrRoom: tableOrRoom.trim(), reason: waiterReason, note: waiterNote.trim() })
      .then(() => setSubmitted(true))
      .catch((reason: unknown) => {
        console.error('[waiter-call] Failed to submit request:', reason)
        setError(reason instanceof Error ? reason.message : 'We could not send your request. Please try again.')
      })
      .finally(() => setSubmitting(false))
  }

  function handleClose() {
    if (submitting) return
    setTableOrRoom('')
    setWaiterReason(null)
    setWaiterNote('')
    setError(null)
    setSubmitted(false)
    onClose()
  }

  return <div className="fixed inset-0 z-[60] flex items-end justify-center bg-[#10251d]/75 p-0 backdrop-blur-sm sm:items-center sm:p-5" onClick={handleClose}>
    <section role="dialog" aria-modal="true" aria-labelledby="waiter-title" className="max-h-[94vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#fbfaf6] p-5 shadow-2xl sm:rounded-3xl sm:p-7" onClick={(event) => event.stopPropagation()}>
      {submitted ? <div className="py-8 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-[#e7efe6] text-[#2f6845]"><CheckCircle2 size={32} /></span>
        <h2 className="mt-5 font-serif text-3xl text-[#183d2f]">Request sent</h2>
        <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#77786e]">Your request has been sent to the hotel team. A waiter will assist you shortly.</p>
        <button type="button" onClick={handleClose} className="mt-7 w-full rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] hover:bg-[#22523d]">Done</button>
      </div> : <>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#a27b3d]">Guest assistance</p><h2 id="waiter-title" className="mt-1 font-serif text-3xl text-[#183d2f]">Call a waiter</h2><p className="mt-2 text-sm leading-6 text-[#77786e]">Let us know where you are and how we can help.</p></div>
          <button type="button" onClick={handleClose} disabled={submitting} aria-label="Close waiter request" className="grid size-9 shrink-0 place-items-center rounded-full bg-[#efede6] text-[#526056] hover:bg-[#e5e1d7] disabled:opacity-50"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-5">
          <div><label htmlFor="table-or-room" className="mb-2 block text-sm font-semibold text-[#244333]">Table / Suite number <span className="text-[#a45d3d]">*</span></label><input id="table-or-room" type="text" required value={tableOrRoom} onChange={(event) => setTableOrRoom(event.target.value)} placeholder="Enter your table or suite number" className="h-12 w-full rounded-xl border border-[#e2ddcf] bg-white px-4 text-sm text-[#1b352b] outline-none placeholder:text-[#aaa597] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" /></div>
          <fieldset><legend className="mb-3 text-sm font-semibold text-[#244333]">Reason for calling <span className="text-[#a45d3d]">*</span></legend><div className="grid grid-cols-2 gap-2.5">
            {waiterReasons.map((reason) => <button key={reason.value} type="button" aria-pressed={waiterReason === reason.value} onClick={() => setWaiterReason(reason.value)} className={`rounded-xl border p-3 text-left transition ${waiterReason === reason.value ? 'border-[#315d43] bg-[#e8efe7] ring-1 ring-[#315d43]/20' : 'border-[#e5e0d5] bg-white hover:border-[#c5a66b]'}`}><span className="flex items-center justify-between gap-2"><span className="text-sm font-semibold text-[#244333]">{reason.label}</span><span className={`grid size-4 place-items-center rounded-full border ${waiterReason === reason.value ? 'border-[#315d43] bg-[#315d43] text-white' : 'border-[#c9c5b9] bg-white'}`}>{waiterReason === reason.value && <Check size={11} />}</span></span><span className="mt-1 block text-[11px] text-[#858579]">{reason.description}</span></button>)}
          </div></fieldset>
          <div><label htmlFor="waiter-note" className="mb-2 block text-sm font-semibold text-[#244333]">Additional information <span className="font-normal text-[#8b8b7e]">(optional)</span></label><textarea id="waiter-note" rows={3} value={waiterNote} onChange={(event) => setWaiterNote(event.target.value)} placeholder="Add any details that may help us..." className="w-full resize-y rounded-xl border border-[#e2ddcf] bg-white px-4 py-3 text-sm leading-6 text-[#1b352b] outline-none placeholder:text-[#aaa597] focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15" /></div>
          {error && <div role="alert" className="flex items-start gap-2 rounded-xl border border-[#e6c7a5] bg-[#fff8ed] p-3 text-xs leading-5 text-[#80572c]"><AlertCircle size={16} className="mt-0.5 shrink-0" />{error}</div>}
          <button type="submit" disabled={!tableOrRoom.trim() || !waiterReason || submitting} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#173f30] px-5 py-3.5 text-sm font-semibold text-[#f4d38b] transition hover:bg-[#22523d] disabled:cursor-not-allowed disabled:opacity-50">{submitting ? <><LoaderCircle size={17} className="animate-spin" /> Sending request…</> : <><Bell size={16} /> Send request</>}</button>
          <p className="text-center text-[11px] text-[#929084]">Please provide your table or suite number so our team can find you.</p>
        </form>
      </>}
    </section>
  </div>
}