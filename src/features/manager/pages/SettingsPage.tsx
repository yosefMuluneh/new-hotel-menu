import { useEffect, useState, type FormEvent } from 'react'
import { KeyRound, Save } from 'lucide-react'
import { useManagerAuth } from '../auth/ManagerAuthProvider'
import { saveHotelSettings, subscribeHotelSettings, type HotelSettings } from '../services/managerData'

export function SettingsPage() {
  const { changePin } = useManagerAuth()
  const [settings, setSettings] = useState<HotelSettings>({ hotelName: 'Grand Addis Hotel & Suites', currency: 'Br', taxPercentage: 15, serviceFeePercentage: 10 })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinBusy, setPinBusy] = useState(false)
  const [pinNotice, setPinNotice] = useState('')
  const [pinError, setPinError] = useState('')

  useEffect(() => subscribeHotelSettings((value) => {
    if (value) setSettings({
      hotelName: value.hotelName || 'Grand Addis Hotel & Suites',
      currency: value.currency || 'Br',
      taxPercentage: value.taxPercentage ?? 0,
      serviceFeePercentage: value.serviceFeePercentage ?? 0,
    })
    setLoading(false)
  }, (reason) => { setError(reason.message); setLoading(false) }), [])

  async function submitSettings(event: FormEvent) {
    event.preventDefault()
    setBusy(true); setNotice(''); setError('')
    try { await saveHotelSettings(settings as Record<string, unknown>); setNotice('Hotel settings saved.') }
    catch (reason) { setError(reason instanceof Error ? reason.message : 'Could not save settings.') }
    finally { setBusy(false) }
  }

  async function submitPin(event: FormEvent) {
    event.preventDefault(); setPinBusy(true); setPinNotice(''); setPinError('')
    if (!/^[0-9]{6,12}$/.test(newPin)) { setPinError('Use a PIN containing 6–12 digits.'); setPinBusy(false); return }
    if (newPin !== confirmPin) { setPinError('The PIN entries do not match.'); setPinBusy(false); return }
    try { await changePin(newPin); setNewPin(''); setConfirmPin(''); setPinNotice('Manager PIN updated successfully.') }
    catch (reason) { setPinError(reason instanceof Error ? reason.message : 'Could not update manager PIN.') }
    finally { setPinBusy(false) }
  }

  const field = 'mt-1.5 h-11 w-full rounded-xl border border-[#e2ddcf] bg-white px-3 text-sm outline-none focus:border-[#b68a42]'
  return <div>
    <div className="mb-6"><p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a27b3d]">Configuration</p><h1 className="mt-1 font-serif text-3xl text-[#183d2f]">Hotel settings</h1><p className="mt-2 text-sm text-[#77786e]">Manage hotel details, pricing and manager access.</p></div>
    <form onSubmit={submitSettings} className="max-w-2xl rounded-2xl border border-[#e6e1d5] bg-white p-5 sm:p-7">
      <h2 className="mb-5 font-semibold text-[#244333]">Hotel information</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#244333] sm:col-span-2">Hotel name<input required value={settings.hotelName || ''} onChange={(e) => setSettings((s) => ({ ...s, hotelName: e.target.value }))} className={field}/></label>
        <label className="text-sm font-semibold text-[#244333]">Currency<input required value={settings.currency || ''} onChange={(e) => setSettings((s) => ({ ...s, currency: e.target.value }))} className={field}/></label>
        <label className="text-sm font-semibold text-[#244333]">Tax percentage<input type="number" min="0" max="100" step=".01" value={settings.taxPercentage ?? 0} onChange={(e) => setSettings((s) => ({ ...s, taxPercentage: Number(e.target.value) }))} className={field}/></label>
        <label className="text-sm font-semibold text-[#244333]">Service fee percentage<input type="number" min="0" max="100" step=".01" value={settings.serviceFeePercentage ?? 0} onChange={(e) => setSettings((s) => ({ ...s, serviceFeePercentage: Number(e.target.value) }))} className={field}/></label>
      </div>
      {notice && <p className="mt-4 text-sm text-[#39704b]">{notice}</p>}
      {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      <button disabled={busy || loading} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#173f30] px-5 py-3 text-sm font-semibold text-[#f4d38b] disabled:opacity-50"><Save size={16}/>{busy ? 'Saving…' : 'Save hotel settings'}</button>
    </form>

    <form onSubmit={submitPin} className="mt-6 max-w-2xl rounded-2xl border border-[#e6e1d5] bg-white p-5 sm:p-7">
      <div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-xl bg-[#e9eee7] text-[#315d43]"><KeyRound size={19}/></span><div><h2 className="font-semibold text-[#244333]">Change manager PIN</h2><p className="mt-1 text-xs text-[#929084]">Use a new 6–12 digit PIN.</p></div></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-semibold text-[#244333]">New PIN<input required type="password" inputMode="numeric" autoComplete="new-password" minLength={6} maxLength={12} pattern="[0-9]{6,12}" value={newPin} onChange={(e) => setNewPin(e.target.value)} className={field}/></label>
        <label className="text-sm font-semibold text-[#244333]">Confirm new PIN<input required type="password" inputMode="numeric" autoComplete="new-password" minLength={6} maxLength={12} pattern="[0-9]{6,12}" value={confirmPin} onChange={(e) => setConfirmPin(e.target.value)} className={field}/></label>
      </div>
      <p className="mt-4 rounded-xl bg-[#f5f3ec] p-3 text-xs leading-5 text-[#77786e]">The PIN is stored in the hotel settings document and checked in the browser. Anyone with access to the app can inspect it or bypass this screen.</p>
      {pinNotice && <p className="mt-4 text-sm text-[#39704b]">{pinNotice}</p>}
      {pinError && <p role="alert" className="mt-4 text-sm text-red-700">{pinError}</p>}
      <button disabled={pinBusy || !newPin || !confirmPin} className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#173f30] px-5 py-3 text-sm font-semibold text-[#f4d38b] disabled:opacity-50"><KeyRound size={16}/>{pinBusy ? 'Updating PIN…' : 'Update manager PIN'}</button>
    </form>
  </div>
}
