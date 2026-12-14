import { useEffect, useState, type FormEvent } from 'react'
import { AlertCircle, CheckCircle2, ChevronDown, ImagePlus, Link2, LoaderCircle, Upload, X } from 'lucide-react'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { storage } from '../../../lib/firebase'
import type { MenuCategory, MenuItem } from '../../../lib/menu'

type Props = {
  open: boolean
  item?: MenuItem | null
  categories: MenuCategory[]
  onClose: () => void
  onSave: (item: MenuItem, originalId?: string) => Promise<void>
}

type ImageMode = 'upload' | 'url'

function getUploadError(reason: unknown) {
  const error = reason as { code?: string; message?: string; customData?: { serverResponse?: string } }
  const code = error?.code || ''
  console.error('Menu image upload failed:', reason)

  if (code === 'storage/unauthorized') {
    return 'Firebase Storage denied this upload. Deploy the current storage.rules and try again.'
  }
  if (code === 'storage/bucket-not-found' || code === 'storage/project-not-found') {
    return 'The configured Firebase Storage bucket could not be found. Check VITE_FIREBASE_STORAGE_BUCKET in your local environment.'
  }
  if (code === 'storage/unknown') {
    return 'Firebase Storage returned an unknown server error. Check that Storage is enabled, VITE_FIREBASE_STORAGE_BUCKET matches the bucket in Firebase Console, and the current Storage rules are deployed. You can use an image URL instead.'
  }
  if (code.startsWith('storage/')) {
    return `Image upload failed (${code.replace('storage/', '')}). ${error.message || 'Check Firebase Storage and try again.'}`
  }
  return error instanceof Error ? error.message : 'Unable to upload this image.'
}

export function MenuItemEditor({ open, item, categories, onClose, onSave }: Props) {
  const [name, setName] = useState('')
  const [nameAmharic, setNameAmharic] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [currency, setCurrency] = useState('Br')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageMode, setImageMode] = useState<ImageMode>('upload')
  const [filePreview, setFilePreview] = useState('')
  const [portion, setPortion] = useState('')
  const [preparationMinutes, setPreparationMinutes] = useState('')
  const [calories, setCalories] = useState('')
  const [dietary, setDietary] = useState('')
  const [isPopular, setIsPopular] = useState(false)
  const [isAvailable, setIsAvailable] = useState(true)
  const [order, setOrder] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!imageFile) {
      setFilePreview('')
      return
    }
    const preview = URL.createObjectURL(imageFile)
    setFilePreview(preview)
    return () => URL.revokeObjectURL(preview)
  }, [imageFile])

  useEffect(() => {
    if (!open) return
    setName(item?.name || '')
    setNameAmharic(item?.nameAmharic || '')
    setCategoryId(item?.categoryId || categories[0]?.id || '')
    setDescription(item?.description || '')
    setPrice(item?.price?.toString() || '')
    setCurrency(item?.currency || 'Br')
    setImageUrl(item?.imageUrl || '')
    setImageFile(null)
    setImageMode(item?.imageUrl ? 'url' : 'upload')
    setPortion(item?.portion || '')
    setPreparationMinutes(item?.preparationMinutes?.toString() || '')
    setCalories(item?.calories?.toString() || '')
    setDietary(item?.dietary?.join(', ') || '')
    setIsPopular(item?.isPopular === true)
    setIsAvailable(item?.isAvailable !== false)
    setOrder(item?.order ?? 0)
    setError('')
  }, [open, item, categories])

  if (!open) return null

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim() || !categoryId || !price || Number(price) < 0) {
      setError('Name, category and a valid price are required.')
      return
    }

    let finalImage = imageUrl.trim()
    if (imageMode === 'url' && finalImage) {
      try {
        const parsed = new URL(finalImage)
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') throw new Error()
      } catch {
        setError('Enter a valid image URL beginning with https:// or http://.')
        return
      }
    }
    if (imageMode === 'upload' && imageFile) {
      if (!imageFile.type.startsWith('image/')) {
        setError('Choose a valid image file.')
        return
      }
      if (imageFile.size > 5 * 1024 * 1024) {
        setError('Image must be smaller than 5 MB.')
        return
      }
      if (!storage) {
        setError('Firebase Storage is not configured. You can switch to Image URL instead.')
        return
      }
    }

    setBusy(true)
    setError('')
    try {
      if (imageMode === 'upload' && imageFile) {
        const safeName = imageFile.name.replace(/[^a-zA-Z0-9._-]/g, '_')
        const path = `menu-items/${crypto.randomUUID()}-${safeName}`
        try {
          const uploaded = await uploadBytes(ref(storage!, path), imageFile, { contentType: imageFile.type })
          finalImage = await getDownloadURL(uploaded.ref)
        } catch (uploadError) {
          throw new Error(getUploadError(uploadError))
        }
      }

      const id = item?.id || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || crypto.randomUUID()
      await onSave({
        id,
        categoryId,
        name: name.trim(),
        nameAmharic: nameAmharic.trim(),
        description: description.trim(),
        price: Number(price),
        currency,
        imageUrl: finalImage,
        portion: portion.trim(),
        preparationMinutes: preparationMinutes ? Number(preparationMinutes) : undefined,
        calories: calories ? Number(calories) : undefined,
        dietary: dietary.split(',').map((value) => value.trim().toLowerCase()).filter(Boolean),
        isPopular,
        isAvailable,
        order,
      }, item?.id)
      onClose()
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Unable to save menu item.')
    } finally {
      setBusy(false)
    }
  }

  const field = 'mt-1.5 h-11 w-full rounded-xl border border-[#e2ddcf] bg-white px-3 text-sm text-[#244333] outline-none transition focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15'
  const selectField = `${field} appearance-none pr-10`
  const imagePreview = imageMode === 'upload' && filePreview ? filePreview : imageUrl

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/55 p-3">
      <section role="dialog" aria-modal="true" aria-labelledby="menu-item-editor-title" className="max-h-[94vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-7">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[.2em] text-[#a27b3d]">Menu management</p>
            <h2 id="menu-item-editor-title" className="mt-1 font-serif text-2xl text-[#183d2f]">{item ? 'Edit menu item' : 'Add menu item'}</h2>
          </div>
          <button onClick={onClose} type="button" aria-label="Close editor" className="grid size-9 place-items-center rounded-full text-[#77786e] transition hover:bg-[#f5f3ec]"><X size={18}/></button>
        </div>

        <form onSubmit={submit} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-medium text-[#244333]">Dish name<input required value={name} onChange={event => setName(event.target.value)} className={field}/></label>
          <label className="text-sm font-medium text-[#244333]">Amharic name<input value={nameAmharic} onChange={event => setNameAmharic(event.target.value)} className={field}/></label>

          <label className="text-sm font-medium text-[#244333]">Category
            <span className="relative mt-1.5 block">
              <select required value={categoryId} onChange={event => setCategoryId(event.target.value)} className={selectField}>
                {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#8b7956]"/>
            </span>
          </label>
          <div className="grid grid-cols-[1fr_90px] gap-2">
            <label className="text-sm font-medium text-[#244333]">Price<input required type="number" min="0" step="0.01" value={price} onChange={event => setPrice(event.target.value)} className={field}/></label>
            <label className="text-sm font-medium text-[#244333]">Currency<input value={currency} onChange={event => setCurrency(event.target.value)} className={field}/></label>
          </div>

          <label className="text-sm font-medium text-[#244333] sm:col-span-2">Description
            <textarea rows={2} value={description} onChange={event => setDescription(event.target.value)} className="mt-1.5 w-full rounded-xl border border-[#e2ddcf] bg-white p-3 text-sm outline-none transition focus:border-[#b68a42] focus:ring-2 focus:ring-[#b68a42]/15"/>
          </label>

          <div className="sm:col-span-2">
            <div className="mb-2 flex items-center justify-between gap-3">
              <label className="text-sm font-semibold text-[#244333]">Dish image</label>
              <span className="text-[11px] text-[#999487]">Optional · up to 5 MB</span>
            </div>
            <div className="mb-3 inline-flex rounded-xl bg-[#f2f0e8] p-1">
              <button type="button" onClick={() => { setImageMode('upload'); setError('') }} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${imageMode === 'upload' ? 'bg-[#173f30] text-[#f4d38b] shadow-sm' : 'text-[#667168] hover:text-[#173f30]'}`}><Upload size={14}/>Upload image</button>
              <button type="button" onClick={() => { setImageMode('url'); setImageFile(null); setError('') }} className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition ${imageMode === 'url' ? 'bg-[#173f30] text-[#f4d38b] shadow-sm' : 'text-[#667168] hover:text-[#173f30]'}`}><Link2 size={14}/>Image URL</button>
            </div>

            {imageMode === 'upload' ? (
              <label className="group flex min-h-36 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#d8d3c5] bg-[#faf9f5] p-4 text-center transition hover:border-[#b68a42] hover:bg-[#f7f4eb]">
                <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" onChange={event => { setImageFile(event.target.files?.[0] || null); setError('') }}/>
                {filePreview ? (
                  <div className="flex w-full items-center gap-4 text-left">
                    <img src={filePreview} alt="Selected dish preview" className="size-20 rounded-xl object-cover shadow-sm"/>
                    <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-[#244333]">{imageFile?.name}</span><span className="mt-1 block text-xs text-[#858579]">{((imageFile?.size || 0) / 1024 / 1024).toFixed(2)} MB · Click to choose another image</span></span>
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8eee7] text-[#315d43]"><CheckCircle2 size={18}/></span>
                  </div>
                ) : (
                  <>
                    <span className="mb-2 grid size-11 place-items-center rounded-xl bg-[#e8eee7] text-[#315d43] transition group-hover:bg-[#dce8dc]"><ImagePlus size={21}/></span>
                    <span className="text-sm font-semibold text-[#244333]">Choose a dish photo</span>
                    <span className="mt-1 text-xs text-[#858579]">PNG, JPG, WEBP or GIF · maximum 5 MB</span>
                    <span className="mt-3 rounded-lg border border-[#d9d2c1] bg-white px-3 py-1.5 text-xs font-semibold text-[#315d43]">Browse files</span>
                  </>
                )}
              </label>
            ) : (
              <div className="rounded-2xl border border-[#e5dfd1] bg-[#faf9f5] p-3">
                <label className="block text-xs font-semibold text-[#526056]">Paste image address
                  <input type="url" value={imageUrl} onChange={event => setImageUrl(event.target.value)} placeholder="https://example.com/dish-photo.jpg" className={field}/>
                </label>
                <p className="mt-2 text-[11px] text-[#858579]">Use a direct, publicly accessible image URL beginning with https:// or http://.</p>
              </div>
            )}

            {imagePreview && (
              <div className="mt-3 flex items-center gap-3 rounded-xl border border-[#e7e2d6] bg-white p-2.5">
                <img src={imagePreview} alt="Dish image preview" className="size-14 rounded-lg bg-[#f0eee7] object-cover" onError={event => { event.currentTarget.style.opacity = '0.25' }}/>
                <div className="min-w-0 flex-1"><p className="text-xs font-semibold text-[#244333]">Image preview</p><p className="mt-1 truncate text-[11px] text-[#858579]">{imageMode === 'upload' && imageFile ? imageFile.name : imageUrl}</p></div>
                <button type="button" onClick={() => { setImageFile(null); setImageUrl('') }} aria-label="Remove image" className="grid size-8 shrink-0 place-items-center rounded-full text-[#8a6258] hover:bg-[#f8eeeb]"><X size={15}/></button>
              </div>
            )}
          </div>

          <label className="text-sm font-medium text-[#244333]">Portion<input value={portion} onChange={event => setPortion(event.target.value)} className={field}/></label>
          <label className="text-sm font-medium text-[#244333]">Preparation minutes<input type="number" min="0" value={preparationMinutes} onChange={event => setPreparationMinutes(event.target.value)} className={field}/></label>
          <label className="text-sm font-medium text-[#244333]">Calories<input type="number" min="0" value={calories} onChange={event => setCalories(event.target.value)} className={field}/></label>
          <label className="text-sm font-medium text-[#244333]">Dietary tags<input value={dietary} onChange={event => setDietary(event.target.value)} placeholder="vegetarian, gluten-free" className={field}/></label>
          <label className="text-sm font-medium text-[#244333]">Display order<input type="number" value={order} onChange={event => setOrder(Number(event.target.value))} className={field}/></label>

          <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm text-[#526056]"><input type="checkbox" checked={isAvailable} onChange={event => setIsAvailable(event.target.checked)} className="accent-[#315d43]"/>Available</label>
            <label className="flex items-center gap-2 text-sm text-[#526056]"><input type="checkbox" checked={isPopular} onChange={event => setIsPopular(event.target.checked)} className="accent-[#315d43]"/>Popular</label>
          </div>

          {error && <p role="alert" className="flex items-start gap-2 rounded-xl border border-[#efd6cc] bg-[#fff6f2] p-3 text-xs leading-5 text-[#984c3a] sm:col-span-2"><AlertCircle size={16} className="mt-0.5 shrink-0"/>{error}</p>}
          <div className="flex justify-end gap-2 border-t border-[#eeeae1] pt-4 sm:col-span-2">
            <button type="button" onClick={onClose} className="rounded-xl border border-[#e2ddcf] px-4 py-2.5 text-sm font-medium text-[#526056] transition hover:bg-[#f5f3ec]">Cancel</button>
            <button disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#173f30] px-5 py-2.5 text-sm font-semibold text-[#f4d38b] transition hover:bg-[#24533f] disabled:cursor-not-allowed disabled:opacity-50">{busy && <LoaderCircle size={15} className="animate-spin" />}{busy ? 'Saving dish…' : 'Save dish'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}
