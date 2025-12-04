import { NextResponse } from 'next/server'
import { saveUsers, saveFacilities, savePrescriptions, getUsers, getFacilities, getPrescriptions, type User, type Facility, type Prescription } from '@/lib/store'

export async function POST(request: Request): Promise<Response> {
  try {
    // Dev-only guard
    const isDev = process.env.NODE_ENV === 'development';
    if (!isDev) {
      return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Seeding is disabled outside development' }, { status: 403 });
    }

    // Optional token guard for demos (set DEV_SEED_TOKEN to require header)
    const requiredToken = process.env.DEV_SEED_TOKEN;
    if (requiredToken) {
      const provided = request.headers.get('x-seed-token');
      if (!provided || provided !== requiredToken) {
        return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Missing or invalid seed token' }, { status: 403 });
      }
    }

    // Optional mode control: ?mode=reset|append (default: reset)
    const url = new URL(request.url);
    const modeParam = url.searchParams.get('mode') || 'reset';
    if (modeParam !== 'reset' && modeParam !== 'append') {
      return NextResponse.json({ ok: false, code: 'BAD_REQUEST', error: 'mode must be reset or append' }, { status: 400 });
    }

    const now = new Date()
    const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString()
    const oneDayAgo = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000).toISOString()
    const nowStr = now.toISOString()

    const users: User[] = [
      {
        id: 'patient-1',
        name: 'Atefa',
        email: 'atefa@test.com',
        password: 'password123',
        role: 'patient',
      },
      {
        id: 'doctor-1',
        name: 'Dr. Osama',
        email: 'osama@test.com',
        password: 'password123',
        role: 'doctor',
        licenseNumber: 'MD-12345',
        specialization: 'General Practitioner',
        yearsOfExperience: 10,
      },
      {
        id: 'pharmacy-1',
        name: 'City Pharmacy',
        email: 'pharmacy@test.com',
        password: 'password123',
        role: 'pharmacy',
        facilityId: 'facility-1',
        licenseNumber: 'PHARM12345',
        isVerified: true,
      },
      {
        id: 'admin-1',
        name: 'Admin User',
        email: 'admin@test.com',
        password: 'password123',
        role: 'admin',
      },
    ]

    const facilities: Facility[] = [
      {
        id: 'facility-1',
        name: 'City General Hospital',
        code: 'CGH001',
        location: 'Downtown Medical Center',
        licenseNumber: 'HOSP12345',
        isVerified: true,
      },
      {
        id: 'facility-2',
        name: 'Westside Clinic',
        code: 'WSC002',
        location: 'Westside Shopping District',
        licenseNumber: 'CLIN56789',
        isVerified: true,
      },
    ]

    const prescriptions: Prescription[] = [
      {
        id: 'rx-1',
        patientId: 'patient-1',
        doctorId: 'doctor-1',
        pharmacyId: 'pharmacy-1',
        facilityId: 'facility-1',
        doctorLicenseNumber: 'MD-12345',
        facilityCode: 'CGH001',
        medications: [
          { name: 'Paracetamol', dosage: '500mg', frequency: '3 times daily', duration: '7 days', instructions: 'Take with food' },
        ],
        diagnosis: 'URTI',
        notes: 'Sample dispensed prescription',
        status: 'dispensed',
        createdAt: twoDaysAgo,
        updatedAt: oneDayAgo,
        dispensedAt: oneDayAgo,
        lastStatusChangedAt: oneDayAgo,
        createdBy: 'doctor-1',
        isControlledSubstance: false,
      },
      {
        id: 'rx-2',
        patientId: 'patient-1',
        doctorId: 'doctor-1',
        facilityId: 'facility-1',
        doctorLicenseNumber: 'MD-12345',
        facilityCode: 'CGH001',
        medications: [
          { name: 'Amoxicillin', dosage: '500mg', frequency: '3 times daily', duration: '10 days', instructions: 'Complete full course' },
        ],
        diagnosis: 'Bacterial Sinusitis',
        notes: 'Pending prescription to send',
        status: 'pending',
        createdAt: nowStr,
        updatedAt: nowStr,
        lastStatusChangedAt: nowStr,
        createdBy: 'doctor-1',
        isControlledSubstance: false,
      },
    ]

    // Compute final arrays depending on mode
    const finalUsers = modeParam === 'append' ? [...getUsers(), ...users] : users;
    const finalFacilities = modeParam === 'append' ? [...getFacilities(), ...facilities] : facilities;
    const finalPrescriptions = modeParam === 'append' ? [...getPrescriptions(), ...prescriptions] : prescriptions;

    saveUsers(finalUsers)
    saveFacilities(finalFacilities)
    savePrescriptions(finalPrescriptions)

    return NextResponse.json({
      ok: true,
      mode: modeParam,
      users: finalUsers.length,
      facilities: finalFacilities.length,
      prescriptions: finalPrescriptions.length,
    })
  } catch (error) {
    console.error('Seed error:', error);
    return NextResponse.json({ ok: false, code: 'SEED_FAILED', error: 'Seed operation failed' }, { status: 500 });
  }
}
