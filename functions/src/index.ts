import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { Firestore } from '@google-cloud/firestore'
import { initializeApp, getApps } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { defineSecret } from 'firebase-functions/params'
import { HttpsError, onCall } from 'firebase-functions/v2/https'

const FIRESTORE_DATABASE_ID = 'ai-studio-ethiopiastartupi-ae94ad6c-6c9c-4ab7-8c0a-017735c9e53e'
const MANAGER_PIN = defineSecret('MANAGER_PIN')
const app = getApps()[0] ?? initializeApp()
const store = new Firestore({ projectId: 'favorable-scope-slj64', databaseId: FIRESTORE_DATABASE_ID })
const credentialsRef = store.collection('managerAuth').doc('credentials')

function isValidPin(pin: string) { return /^[0-9]{6,12}$/.test(pin) }
function matchesPin(pin: string, expected: string) {
  const supplied = Buffer.from(pin)
  const target = Buffer.from(expected)
  return supplied.length === target.length && timingSafeEqual(supplied, target)
}
function hashPin(pin: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(pin, salt, 64).toString('hex')
  return { salt, hash, updatedAt: Date.now() }
}

export const verifyManagerPin = onCall(
  { region: 'europe-west2', secrets: [MANAGER_PIN], maxInstances: 5 },
  async (request) => {
    const pin = typeof request.data?.pin === 'string' ? request.data.pin.trim() : ''
    if (!isValidPin(pin)) throw new HttpsError('invalid-argument', 'Enter a 6–12 digit manager PIN.')

    const ip = request.rawRequest.ip || 'unknown'
    const attemptId = createHash('sha256').update(ip).digest('hex')
    const attemptRef = store.collection('managerLoginAttempts').doc(attemptId)
    const now = Date.now()
    const windowMs = 15 * 60 * 1000

    const allowed = await store.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(attemptRef)
      const data = snapshot.data()
      const attempts = data && now - Number(data.windowStartedAt) < windowMs ? Number(data.count || 0) : 0
      if (attempts >= 5) return false
      transaction.set(attemptRef, {
        count: attempts + 1,
        windowStartedAt: attempts === 0 ? now : Number(data?.windowStartedAt || now),
        updatedAt: now,
      })
      return true
    })
    if (!allowed) throw new HttpsError('resource-exhausted', 'Too many attempts. Please wait 15 minutes and try again.')

    const stored = await credentialsRef.get()
    let valid = false
    if (stored.exists) {
      const data = stored.data()!
      const candidate = scryptSync(pin, String(data.salt), 64)
      const expected = Buffer.from(String(data.hash), 'hex')
      valid = candidate.length === expected.length && timingSafeEqual(candidate, expected)
    } else {
      // One-time bootstrap: migrate the initial PIN from Secret Manager into a salted hash.
      valid = matchesPin(pin, MANAGER_PIN.value())
      if (valid) await credentialsRef.set(hashPin(pin))
    }
    if (!valid) throw new HttpsError('permission-denied', 'Incorrect manager PIN.')

    await attemptRef.delete()
    const token = await getAuth(app).createCustomToken('hotel-manager', { manager: true })
    return { token }
  },
)

export const changeManagerPin = onCall(
  { region: 'europe-west2', maxInstances: 5 },
  async (request) => {
    if (request.auth?.token.manager !== true) {
      throw new HttpsError('unauthenticated', 'Manager sign-in is required.')
    }
    const newPin = typeof request.data?.newPin === 'string' ? request.data.newPin.trim() : ''
    if (!isValidPin(newPin)) {
      throw new HttpsError('invalid-argument', 'PIN must contain 6–12 digits.')
    }
    await credentialsRef.set(hashPin(newPin))
    return { success: true }
  },
)
