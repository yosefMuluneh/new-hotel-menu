import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { onAuthStateChanged, signInWithCustomToken, signOut, type User } from 'firebase/auth'
import { httpsCallable } from 'firebase/functions'
import { auth, functions } from '../../../lib/firebase'

type AuthContextValue = { user: User | null; loading: boolean; isManager: boolean; login: (pin: string) => Promise<void>; changePin: (newPin: string) => Promise<void>; logout: () => Promise<void> }
const ManagerAuthContext = createContext<AuthContextValue | null>(null)

export function ManagerAuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [isManager, setIsManager] = useState(false)
  useEffect(() => {
    if (!auth) { setLoading(false); return }
    return onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser)
      if (!nextUser) { setIsManager(false); setLoading(false); return }
      try { const token = await nextUser.getIdTokenResult(); setIsManager(token.claims.manager === true) }
      catch { setIsManager(false) }
      setLoading(false)
    })
  }, [])
  const value = useMemo<AuthContextValue>(() => ({
    user, loading, isManager,
    async login(pin) {
      if (!functions || !auth) throw new Error('Firebase authentication is not configured.')
      const verify = httpsCallable<{ pin: string }, { token: string }>(functions, 'verifyManagerPin')
      const response = await verify({ pin })
      await signInWithCustomToken(auth, response.data.token)
      await auth.currentUser?.getIdToken(true)
      const token = await auth.currentUser?.getIdTokenResult()
      if (token?.claims.manager !== true) throw new Error('This account does not have manager access.')
      setUser(auth.currentUser)
      setIsManager(true)
    },
    async changePin(newPin) {
      if (!functions) throw new Error('Firebase Functions is not configured.')
      const change = httpsCallable<{ newPin: string }, { success: boolean }>(functions, 'changeManagerPin')
      await change({ newPin })
    },
    async logout() { if (auth) await signOut(auth) },
  }), [user, loading, isManager])
  return <ManagerAuthContext.Provider value={value}>{children}</ManagerAuthContext.Provider>
}
export function useManagerAuth() {
  const context = useContext(ManagerAuthContext)
  if (!context) throw new Error('useManagerAuth must be used inside ManagerAuthProvider')
  return context
}
