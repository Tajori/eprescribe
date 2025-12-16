import { describe, it, expect } from 'vitest'
import { saveUsers, saveFacilities, createPrescription, signPrescriptionWithPin, getPrescriptions, CENTRAL_MEDICATION_LIST } from '../../lib/store'

describe('smoke integration', () => {
  it('creates and signs prescription end-to-end', () => {
    const initialUsers = [
      {
        id: 'patient-test',
        name: 'Test Patient',
        email: 'patient@test.local',
        password: 'pass',
        role: 'patient'
      },
      {
        id: 'doctor-test',
        name: 'Test Doctor',
        email: 'doctor@test.local',
        password: 'pass',
        role: 'doctor',
        licenseNumber: 'MD-TEST-1',
        pin: '1234',
        facilityIds: ['facility-test']
      }
    ]

    const facilities = [
      { id: 'facility-test', name: 'Test Facility', code: 'TF001', location: 'Local' }
    ]

    saveUsers(initialUsers as any)
    saveFacilities(facilities as any)

    const medName = CENTRAL_MEDICATION_LIST[0] || 'Paracetamol'
    const prescription = createPrescription({
      patientId: 'patient-test',
      doctorId: 'doctor-test',
      facilityId: 'facility-test',
      medications: [{ name: medName, dosage: '500mg', frequency: 'once', duration: '1 day' }],
      diagnosis: 'Test diagnosis',
      notes: 'Test notes',
      status: 'pending'
    })

    expect(prescription).toBeTruthy()

    const signed = signPrescriptionWithPin(prescription.id, 'doctor-test', '1234')
    expect(signed).toBeTruthy()

    const all = getPrescriptions()
    expect(all.length).toBeGreaterThanOrEqual(1)
  })
})
