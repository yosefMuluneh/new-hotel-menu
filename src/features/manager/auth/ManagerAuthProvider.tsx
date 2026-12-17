import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../../../lib/firebase'

const SESSION_KEY = 'hotel-menu-manager-unlocked'
type AuthContextValue = { loading: boolean; isManager: boolean; login: (pin: string) => Promise<void>; changePin: (newPin: string) => Promise<void>; logout: () => Promise<void> }
const ManagerAuthContext = createContext<AuthContextValue | null>(null)

function settingsRef() {
  if (!db) throw new Error('Firestore is not configured.')
  return doc(db, 'hotelConfig', 'active_settings')
}

export function ManagerAuthProvider({ children }: { children: ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [isManager, setIsManager] = useState(false)

  useEffect(() => {
    setIsManager(sessionStorage.getItem(SESSION_KEY) === 'true')
    setLoading(false)
  }, [])

  const value = useMemo<AuthContextValue>(() => ({
    loading,
    isManager,
    async login(pin) {
      const snapshot = await getDoc(settingsRef())
      const storedPin = snapshot.data()?.managerPin
      if (typeof storedPin !== 'string' || !storedPin) {
        throw new Error('No manager PIN is configured. Check the existing hotel settings document.')
      }
      if (pin !== storedPin) throw new Error('Incorrect PIN. Please try again.')
      sessionStorage.setItem(SESSION_KEY, 'true')
      setIsManager(true)
    },
    async changePin(newPin) {
      await setDoc(settingsRef(), { managerPin: newPin, id: 'active_settings', updatedAt: Date.now() }, { merge: true })
    },
    async logout() {
      sessionStorage.removeItem(SESSION_KEY)
      setIsManager(false)
    },
  }), [loading, isManager])

  return <ManagerAuthContext.Provider value={value}>{children}</ManagerAuthContext.Provider>
}

export function useManagerAuth() {
  const context = useContext(ManagerAuthContext)
  if (!context) throw new Error('useManagerAuth must be used inside ManagerAuthProvider')
  return context
}
