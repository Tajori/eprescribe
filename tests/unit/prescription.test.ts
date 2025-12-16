import { describe, it, expect, beforeEach } from 'vitest'
import {
  saveUsers,
  saveFacilities,
  createPrescription,
  signPrescriptionWithPin,
  getPrescriptions,
  CENTRAL_MEDICATION_LIST,
  createDoctorByAdmin,
  getUserById,
  getUsers,
} from '../../lib/store.ts'

function seed() {
  const users = [
    {
      id: 'patient-utest',
      name: 'UT Patient',
      email: 'ut_patient@test.local',
      password: 'pass',
      role: 'patient'
    },
    {
      id: 'admin-utest',
      name: 'UT Admin',
      email: 'ut_admin@test.local',
      password: 'pass',
      role: 'admin'
    }
  ]

  saveUsers(users as any)

  const facilities = [
    { id: 'facility-utest', name: 'UT Facility', code: 'UTF01', location: 'Local' }
  ]

  saveFacilities(facilities as any)

  const doctor = createDoctorByAdmin('admin-utest', {
    name: 'UT Doctor',
    email: 'ut_doc@test.local',
    password: 'pass',
    role: 'doctor',
    licenseNumber: 'MD-UT-1',
  }, ['facility-utest'])

  const docId = doctor?.id || 'doctor-1'
  const d = getUserById(docId)
  if (d) {
    d.pin = '9999'
    const all = getUsers()
    const idx = all.findIndex(u => u.id === d.id)
    if (idx !== -1) all[idx] = d
    else all.push(d)
    saveUsers(all as any)
  }
  return docId
}

describe('prescription store (unit)', () => {
  let doctorId: string

  beforeEach(() => {
    doctorId = seed()
  })

  it('accepts medications from central list', () => {
    const med = CENTRAL_MEDICATION_LIST[0] || 'Paracetamol'
    const created = createPrescription({
      patientId: 'patient-utest',
      doctorId,
      facilityId: 'facility-utest',
      medications: [{ name: med, dosage: '10mg', frequency: 'once', duration: '1 day' }],
      diagnosis: 'Unit test',
      notes: '',
      status: 'pending'
    })
    expect(created).toBeTruthy()
  })

  it('rejects medications not in central list', () => {
    expect(() => createPrescription({
      patientId: 'patient-utest',
      doctorId,
      facilityId: 'facility-utest',
      medications: [{ name: 'NotInList', dosage: '1', frequency: 'once', duration: '1 day' }],
      diagnosis: 'Bad med',
      notes: '',
      status: 'pending'
    })).toThrow()
  })

  it('signs prescription only with correct pin', () => {
    const prescriptions = getPrescriptions()
    const rx = prescriptions[0]
    expect(signPrescriptionWithPin(rx.id, doctorId, '0000')).toBe(false)
    expect(signPrescriptionWithPin(rx.id, doctorId, '9999')).toBe(true)
  })
})
