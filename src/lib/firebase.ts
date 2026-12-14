import { initializeApp, getApps, type FirebaseApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getFunctions } from 'firebase/functions'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}

// This project stores its menu in a named Firestore database, not (default).
const FIRESTORE_DATABASE_ID =
  'ai-studio-ethiopiastartupi-ae94ad6c-6c9c-4ab7-8c0a-017735c9e53e'

const hasFirebaseConfig = Object.values(firebaseConfig).every(Boolean)

export const firebaseApp: FirebaseApp | null = hasFirebaseConfig
  ? getApps()[0] ?? initializeApp(firebaseConfig)
  : null

export const auth = firebaseApp ? getAuth(firebaseApp) : null
export const db = firebaseApp
  ? getFirestore(firebaseApp, FIRESTORE_DATABASE_ID)
  : null

export const functions = firebaseApp ? getFunctions(firebaseApp, 'europe-west2') : null
export const storage = firebaseApp ? getStorage(firebaseApp) : null
export const isFirebaseConfigured = Boolean(firebaseApp)
