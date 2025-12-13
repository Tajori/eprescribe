import { saveUsers, saveFacilities, createPrescription, signPrescriptionWithPin, getPrescriptions, CENTRAL_MEDICATION_LIST } from '../lib/store.ts'

async function run() {
  // Seed minimal server-side data (server mode: typeof window === 'undefined')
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

  // Create a prescription using a med from the central list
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

  console.log('Created prescription:', prescription.id)

  const signed = signPrescriptionWithPin(prescription.id, 'doctor-test', '1234')
  console.log('Signed:', signed)

  const all = getPrescriptions()
  console.log('All prescriptions count:', all.length)

  if (!prescription || !signed) {
    console.error('Smoke test failed')
    process.exit(1)
  }

  console.log('Smoke test succeeded')
  process.exit(0)
}

run().catch(err => { console.error(err); process.exit(1) })
