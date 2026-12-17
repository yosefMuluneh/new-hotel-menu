import { useEffect, useState } from 'react'
import type { MenuCategory, MenuItem } from '../../../lib/menu'
import { subscribeManagerData } from '../services/managerData'
export function useManagerMenu() {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [items, setItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  useEffect(() => subscribeManagerData((c,i) => { setCategories(c); setItems(i); setLoading(false); setError(null) }, (e) => { setError(e.message); setLoading(false) }), [])
  return { categories, items, loading, error }
}
