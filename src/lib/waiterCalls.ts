import { collection, doc, setDoc } from 'firebase/firestore'
import { db } from './firebase'

export type WaiterReason = 'bill' | 'order' | 'refill-water' | 'urgent'

type CreateWaiterCallInput = {
  tableOrRoom: string
  reason: WaiterReason
  note: string
}

export async function createWaiterCall(input: CreateWaiterCallInput): Promise<string> {
  if (!db) {
    throw new Error('The service is temporarily unavailable. Please ask the hotel team for assistance.')
  }

  const callRef = doc(collection(db, 'waiterCalls'))

  await setDoc(callRef, {
    id: callRef.id,
    tableOrRoom: input.tableOrRoom,
    serviceType: 'waiter',
    reason: input.reason,
    note: input.note,
    status: 'pending',
    createdAt: Date.now(),
  })

  return callRef.id
}
