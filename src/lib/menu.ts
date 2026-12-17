import { collection, onSnapshot } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import { db } from './firebase'

export type MenuCategory = {
  id: string
  name: string
  nameAmharic?: string
  description?: string
  icon?: string
  order?: number
}

export type MenuItem = {
  id: string
  categoryId: string
  name: string
  nameAmharic?: string
  description?: string
  price: number
  currency?: string
  imageUrl?: string
  calories?: number
  dietary?: string[]
  portion?: string
  preparationMinutes?: number
  isAvailable?: boolean
  isPopular?: boolean
  order?: number
}

function sortByOrder<T extends { order?: number; name: string }>(items: T[]) {
  return [...items].sort((a, b) => (a.order ?? Number.MAX_SAFE_INTEGER) - (b.order ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name))
}

export function useMenuData() {
  const [categories, setCategories] = useState<MenuCategory[]>([])
  const [menuItems, setMenuItems] = useState<MenuItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!db) {
      setLoading(false)
      setError('Firebase is not configured. Check the VITE_FIREBASE values in your .env file.')
      return
    }

    let categoryLoaded = false
    let itemsLoaded = false
    const updateLoading = () => {
      if (categoryLoaded && itemsLoaded) setLoading(false)
    }

    const handleCategoriesError = (reason: Error) => {
      console.error('[menu] Failed to read Firestore collection "categories":', reason)
      setError(`Categories: ${reason.message || 'Unable to read this collection.'}`)
      setLoading(false)
    }

    const handleMenuItemsError = (reason: Error) => {
      console.error('[menu] Failed to read Firestore collection "menuItems":', reason)
      setError(`Menu items: ${reason.message || 'Unable to read this collection.'}`)
      setLoading(false)
    }

    const stopCategories = onSnapshot(
      collection(db, 'categories'),
      (snapshot) => {
        const next = snapshot.docs.map((document) => {
          const data = document.data()
          return {
            id: String(data.id ?? document.id),
            name: String(data.name ?? 'Untitled category'),
            nameAmharic: typeof data.nameAmharic === 'string' ? data.nameAmharic : undefined,
            description: typeof data.description === 'string' ? data.description : undefined,
            icon: typeof data.icon === 'string' ? data.icon : undefined,
            order: typeof data.order === 'number' ? data.order : undefined,
          }
        })
        if (import.meta.env.DEV) {
          console.info(`[menu] Firestore categories: ${snapshot.size} document(s)`, snapshot.docs.map((document) => document.id))
        }
        setCategories(sortByOrder(next))
        categoryLoaded = true
        updateLoading()
      },
      handleCategoriesError,
    )

    const stopMenuItems = onSnapshot(
      collection(db, 'menuItems'),
      (snapshot) => {
        const next = snapshot.docs.map((document) => {
          const data = document.data()
          return {
            id: String(data.id ?? document.id),
            categoryId: String(data.categoryId ?? ''),
            name: String(data.name ?? 'Untitled dish'),
            nameAmharic: typeof data.nameAmharic === 'string' ? data.nameAmharic : undefined,
            description: typeof data.description === 'string' ? data.description : undefined,
            price: typeof data.price === 'number' ? data.price : 0,
            currency: typeof data.currency === 'string' ? data.currency : undefined,
            imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
            calories: typeof data.calories === 'number' ? data.calories : undefined,
            dietary: Array.isArray(data.dietary) ? data.dietary.filter((value): value is string => typeof value === 'string') : [],
            portion: typeof data.portion === 'string' ? data.portion : undefined,
            preparationMinutes: typeof data.preparationMinutes === 'number' ? data.preparationMinutes : undefined,
            isAvailable: data.isAvailable !== false,
            isPopular: data.isPopular === true,
            order: typeof data.order === 'number' ? data.order : undefined,
          }
        })
        if (import.meta.env.DEV) {
          console.info(`[menu] Firestore menuItems: ${snapshot.size} document(s)`, snapshot.docs.map((document) => document.id))
        }
        setMenuItems(sortByOrder(next))
        itemsLoaded = true
        updateLoading()
      },
      handleMenuItemsError,
    )

    return () => {
      stopCategories()
      stopMenuItems()
    }
  }, [])

  return { categories, menuItems, loading, error }
}
