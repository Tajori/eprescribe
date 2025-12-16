import { NextResponse, NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth'
import { getPrescriptionById, getFacilityById, getUserById, updatePrescription } from '@/lib/mongo'
import { allowTransition } from '@/lib/store'

// POST: assign a pharmacy to a prescription (owner only)
export async function POST(
  request: NextRequest,
  context: { params: any }
) {
  try {
    const user = await getAuthUser(request as NextRequest)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { pharmacyId } = await request.json()
    if (!pharmacyId) return NextResponse.json({ error: 'Pharmacy ID is required' }, { status: 400 })

    const id = context.params?.id ?? context.params
    const rx = await getPrescriptionById(id)
    if (!rx) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 })

    // Tenant isolation: only allow when same tenant or platform admin
    if (user.role !== 'platform_super_admin' && user.tenant_id !== rx.tenant_id) {
      return NextResponse.json({ error: 'Forbidden (tenant mismatch)' }, { status: 403 })
    }

    // Ownership: patient owner or prescribing doctor
    const isOwner = (user.role === 'patient' && user.id === rx.patientId) || (user.role === 'doctor' && user.id === rx.doctorId)
    if (!isOwner && user.role !== 'platform_super_admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    // Validate target pharmacy
    const targetPharmacy = await getUserById(pharmacyId)
    if (!targetPharmacy || targetPharmacy.role !== 'pharmacy' || !targetPharmacy.isVerified) {
      return NextResponse.json({ error: 'Invalid or unverified pharmacy' }, { status: 422 })
    }

    // Tenant isolation: pharmacy must be same tenant
    if (user.role !== 'platform_super_admin' && targetPharmacy.tenant_id !== rx.tenant_id) {
      return NextResponse.json({ error: 'Forbidden (pharmacy tenant mismatch)' }, { status: 403 })
    }

    // Validate status for transition
    if (['dispensed', 'completed', 'cancelled'].includes(rx.status)) {
      return NextResponse.json({ error: 'Invalid state for sending to pharmacy' }, { status: 409 })
    }
    if (!allowTransition(rx.status as any, 'sent_to_pharmacy' as any)) {
      return NextResponse.json({ error: `Invalid state transition from ${rx.status} to sent_to_pharmacy` }, { status: 409 })
    }

    const now = new Date().toISOString()
    const updated = await updatePrescription(rx.id, {
      pharmacyId: targetPharmacy.id,
      status: 'sent_to_pharmacy',
      sentToPharmacyAt: now,
      updatedAt: now,
      lastStatusChangedAt: now,
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error sending prescription to pharmacy:', error)
    return NextResponse.json({ error: 'Failed to send prescription to pharmacy' }, { status: 500 })
  }
}