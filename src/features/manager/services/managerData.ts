import { collection, deleteDoc, doc, onSnapshot, orderBy, query, setDoc, updateDoc, writeBatch, getDocs } from 'firebase/firestore'
import { db } from '../../../lib/firebase'
import type { MenuCategory, MenuItem } from '../../../lib/menu'
function database() { if (!db) throw new Error('Firestore is not configured.'); return db }

export function subscribeManagerData(onData: (categories: MenuCategory[], items: MenuItem[]) => void, onError: (error: Error) => void) {
  const store = database(); let categories: MenuCategory[] = [], items: MenuItem[] = []
  let categoriesReady = false, itemsReady = false
  const publish = () => { if (categoriesReady && itemsReady) onData(categories, items) }
  const stopCategories = onSnapshot(collection(store, 'categories'), (snapshot) => {
    categories = snapshot.docs.map((d) => ({ ...d.data(), id: d.id } as MenuCategory)).sort((a,b)=>(a.order??999999)-(b.order??999999)); categoriesReady = true; publish()
  }, onError)
  const stopItems = onSnapshot(collection(store, 'menuItems'), (snapshot) => {
    items = snapshot.docs.map((d) => ({ ...d.data(), id: d.id } as MenuItem)).sort((a,b) => (a.order ?? 999999) - (b.order ?? 999999)); itemsReady = true; publish()
  }, onError)
  return () => { stopCategories(); stopItems() }
}
export async function saveCategory(category: MenuCategory, originalId?: string) {
  const store = database(), id = (originalId || category.id || crypto.randomUUID()).trim()
  const snapshot = await getDocs(collection(store, 'categories'))
  const ordered = snapshot.docs.filter((d) => d.id !== originalId).map((d) => ({ ...d.data(), id: d.id } as MenuCategory))
  const position = Math.max(0, Math.min(ordered.length, Math.floor(category.order ?? ordered.length + 1) - 1))
  ordered.splice(position, 0, { ...category, id })
  const batch = writeBatch(store)
  ordered.forEach((entry, index) => batch.set(doc(store, 'categories', entry.id), { ...entry, order: index + 1 }))
  if (originalId && originalId !== id) {
    batch.delete(doc(store, 'categories', originalId))
    const items = await getDocs(collection(store, 'menuItems'))
    items.docs.filter((d) => d.data().categoryId === originalId).forEach((d) => batch.update(d.ref, { categoryId: id }))
  }
  await batch.commit()
}
export async function removeCategory(category: MenuCategory) {
  const store = database(), snapshot = await getDocs(collection(store, 'categories'))
  const remaining = snapshot.docs.filter((d) => d.id !== category.id).map((d) => ({ id:d.id, order:Number(d.data().order ?? 999999) })).sort((a,b)=>a.order-b.order)
  const batch = writeBatch(store); batch.delete(doc(store, 'categories', category.id))
  remaining.forEach((entry,index)=>batch.update(doc(store,'categories',entry.id),{order:index+1}))
  await batch.commit()
}
export async function reorderCategories(categories: MenuCategory[]) {
  const store = database(), batch = writeBatch(store)
  categories.forEach((category,index)=>batch.update(doc(store,'categories',category.id),{order:index+1}))
  await batch.commit()
}
export async function saveMenuItem(item: MenuItem, originalId?: string) {
  const store = database(), id = (originalId || item.id || crypto.randomUUID()).trim()
  const cleanItem = Object.fromEntries(Object.entries(item).filter(([, value]) => value !== undefined))
  await setDoc(doc(store, 'menuItems', id), { ...cleanItem, id })
  if (originalId && originalId !== id) await deleteDoc(doc(store, 'menuItems', originalId))
}
export async function removeMenuItem(item: MenuItem) { await deleteDoc(doc(database(), 'menuItems', item.id)) }
export async function reorderMenuItems(items: MenuItem[]) {
  const store = database(), batch = writeBatch(store)
  items.forEach((item, index) => batch.update(doc(store, 'menuItems', item.id), { order: index + 1 }))
  await batch.commit()
}
export async function setWaiterRequestStatus(id: string, status: 'pending' | 'completed') { await updateDoc(doc(database(), 'waiterCalls', id), { status }) }
export async function saveHotelSettings(settings: Record<string, unknown>) {
  await setDoc(doc(database(), 'hotelConfig', 'active_settings'), { ...settings, id: 'active_settings', updatedAt: Date.now() }, { merge: true })
}
export type WaiterRequest = { id: string; tableOrRoom: string; serviceType?: string; reason?: string; note?: string; status: string; createdAt: number }
export function subscribeWaiterRequests(callback: (requests: WaiterRequest[]) => void, onError: (error: Error) => void) {
  return onSnapshot(query(collection(database(), 'waiterCalls'), orderBy('createdAt', 'desc')), (snapshot) => callback(snapshot.docs.map((d) => ({ ...d.data(), id: d.id } as WaiterRequest))), onError)
}
export type HotelSettings = { hotelName?: string; currency?: string; taxPercentage?: number; serviceFeePercentage?: number; updatedAt?: number }
export function subscribeHotelSettings(callback: (settings: HotelSettings | null) => void, onError: (error: Error) => void) {
  return onSnapshot(doc(database(), 'hotelConfig', 'active_settings'), (snapshot) => callback(snapshot.exists() ? snapshot.data() as HotelSettings : null), onError)
}
