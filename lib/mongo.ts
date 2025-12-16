import { MongoClient, Db, Collection } from 'mongodb'
import bcrypt from 'bcryptjs'
import { ObjectId } from 'mongodb'
import { newQrPayload } from './token'
import { sign } from 'crypto'

let client: MongoClient | null = null
let db: Db | null = null

export async function connectToMongo(uri: string) {
  if (client && db) return { client, db }
  client = new MongoClient(uri)
  await client.connect()
  db = client.db()
  return { client, db }
}

export function getDb() {
  if (!db) throw new Error('MongoDB not initialized. Call connectToMongo first.')
  return db
}

export function usersCollection(): Collection {
  return getDb().collection('users')
}

export function prescriptionsCollection(): Collection {
  return getDb().collection('prescriptions')
}

export function facilitiesCollection(): Collection {
  return getDb().collection('facilities')
}

export function tenantsCollection(): Collection {
  return getDb().collection('tenants')
}

export async function getFacilityById(id: string) {
  return await facilitiesCollection().findOne({ id })
}

export async function getPrescriptionById(id: string) {
  return await prescriptionsCollection().findOne({ id })
}

export async function createPrescription(prescription: any) {
  // Insert with timestamps and defaults
  const now = new Date().toISOString()
  const doc = {
    ...prescription,
    createdAt: prescription.createdAt || now,
    updatedAt: prescription.updatedAt || now,
    lastStatusChangedAt: prescription.lastStatusChangedAt || now,
  }
  await prescriptionsCollection().insertOne(doc)
  // log activity
  await insertActivityLog({
    id: `log-${Date.now()}`,
    userId: doc.createdBy || doc.doctorId || 'system',
    userName: '',
    userRole: 'doctor',
    facilityId: doc.facilityId,
    prescriptionId: doc.id,
    action: 'PRESCRIPTION_CREATED',
    actionType: 'PRESCRIPTION_CREATED',
    details: `Prescription ${doc.id} created`,
    metadata: { prescriptionId: doc.id },
    timestamp: now,
    createdAt: now,
    tenant_id: doc.tenant_id || 'tenant-default'
  })
  return doc
}

export async function getPrescriptionsByPatient(patientId: string, tenantId?: string) {
  const filter: any = { patientId }
  if (tenantId) filter.tenant_id = tenantId
  return await prescriptionsCollection().find(filter).toArray()
}

export async function getPrescriptionsByDoctor(doctorId: string, tenantId?: string) {
  const filter: any = { doctorId }
  if (tenantId) filter.tenant_id = tenantId
  return await prescriptionsCollection().find(filter).toArray()
}

export async function dispensePrescription(prescriptionId: string, pharmacyId: string) {
  const rx = await getPrescriptionById(prescriptionId)
  if (!rx) return false

  // Reject if already finalized
  if (["dispensed", "completed", "cancelled"].includes(rx.status)) return false

  // Enforce that the prescription is assigned to this pharmacy
  if (!rx.pharmacyId || rx.pharmacyId !== pharmacyId) return false

  // Enforce prescription validity (default 30 days)
  const validityDays = typeof rx.prescriptionValidityPeriod === 'number' && rx.prescriptionValidityPeriod > 0 ? rx.prescriptionValidityPeriod : 30
  const createdAtMs = new Date(rx.createdAt).getTime()
  if (Date.now() > createdAtMs + validityDays * 24 * 60 * 60 * 1000) return false

  // Transition
  const now = new Date().toISOString()
  await prescriptionsCollection().updateOne({ id: prescriptionId }, { $set: { status: 'dispensed', dispensedAt: now, updatedAt: now, lastStatusChangedAt: now } })

  // Log activity
  await insertActivityLog({
    id: `log-${Date.now()}`,
    userId: pharmacyId,
    userName: '',
    userRole: 'pharmacy',
    facilityId: rx.facilityId,
    prescriptionId,
    action: 'PRESCRIPTION_DISPENSED',
    actionType: 'PRESCRIPTION_DISPENSED',
    details: `Prescription ${prescriptionId} dispensed by ${pharmacyId}`,
    metadata: { prescriptionId },
    timestamp: now,
    createdAt: now,
    tenant_id: rx.tenant_id || 'tenant-default'
  })

  return true
}

export async function generatePrescriptionQRCode(prescriptionId: string) {
  const rx = await getPrescriptionById(prescriptionId)
  if (!rx) return ''
  const payload = newQrPayload(prescriptionId, rx.tenant_id)
  // Return signed token using lib/token
  const { signQrPayload } = await import('./token')
  const token = signQrPayload(payload)
  await prescriptionsCollection().updateOne({ id: prescriptionId }, { $set: { qrCode: token, updatedAt: new Date().toISOString() } })
  return token
}

export async function verifyPrescriptionQRCode(prescriptionId: string, qrToken: string) {
  const rx = await getPrescriptionById(prescriptionId)
  if (!rx) return false
  const { verifyQrToken } = await import('./token')
  const verification = verifyQrToken(qrToken)
  if (!verification.ok || !verification.payload) return false
  if (verification.payload.rx !== prescriptionId) return false
  if (verification.payload.tenant_id && verification.payload.tenant_id !== rx.tenant_id) return false

  // Anti-replay
  const { consumeJti } = await import('./token')
  consumeJti(verification.payload.jti)

  // Update state
  const now = new Date().toISOString()
  await prescriptionsCollection().updateOne({ id: prescriptionId }, { $set: { qrVerified: true, qrVerifiedAt: now, status: 'dispensed', dispensedAt: now, updatedAt: now, lastStatusChangedAt: now } })

  await insertActivityLog({
    id: `log-${Date.now()}`,
    userId: rx.patientId,
    userName: '',
    userRole: 'patient',
    facilityId: rx.facilityId,
    prescriptionId,
    action: 'PRESCRIPTION_PICKUP_VERIFIED',
    actionType: 'PRESCRIPTION_PICKUP_VERIFIED',
    details: `Prescription ${prescriptionId} pickup verified with QR token`,
    metadata: { prescriptionId },
    timestamp: now,
    createdAt: now,
    tenant_id: rx.tenant_id || 'tenant-default'
  })

  return true
}

export async function updatePrescription(id: string, updates: any) {
  await prescriptionsCollection().updateOne({ id }, { $set: updates })
  return await getPrescriptionById(id)
}

export async function insertActivityLog(log: any) {
  const col = getDb().collection('activityLogs')
  await col.insertOne(log)
  return log
}

export async function getActivityLogs() {
  const col = getDb().collection('activityLogs')
  return await col.find({}).toArray()
}

export async function createFacility(facility: any) {
  const doc = { ...facility }
  await facilitiesCollection().insertOne(doc)
  return doc
}

export async function findUserByEmail(email: string) {
  return await usersCollection().findOne({ email })
}

export async function findUserById(id: string) {
  return await usersCollection().findOne({ id })
}

export async function createUser(user: any) {
  const hashed = await bcrypt.hash(user.password, 10)
  const toInsert = { ...user, password: hashed }
  await usersCollection().insertOne(toInsert)
  const stored = await findUserByEmail(user.email)
  if (stored) {
    // remove password before returning
    const { password, ...rest } = stored as any
    return rest
  }
  return null
}

export async function createUserDirect(user: any) {
  const hashed = await bcrypt.hash(user.password, 10)
  const toInsert = { ...user, password: hashed }
  await usersCollection().insertOne(toInsert)
  const stored = await findUserByEmail(user.email)
  if (stored) {
    // remove password before returning
    const { password, ...rest } = stored as any
    return rest
  }
  return null
}

export async function saveUsersToMongo(users: any[]) {
  // Clear existing users
  await usersCollection().deleteMany({})
  
  // Insert all users with proper password hashing
  for (const user of users) {
    await createUserDirect(user)
  }
}

export async function verifyUser(email: string, password: string) {
  const user = await findUserByEmail(email)
  if (!user) return null
  const ok = await bcrypt.compare(password, (user as any).password)
  if (!ok) return null
  const { password: _p, ...rest } = user as any
  return rest
}
