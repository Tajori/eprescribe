import { NextResponse, NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth'
import { getPrescriptionById, updatePrescription } from '@/lib/mongo'
import { allowTransition } from '@/lib/store'

export async function POST(
  request: NextRequest,
  context: { params: any }
) {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const id = context.params?.id ?? context.params
    const rx = await getPrescriptionById(id)
    if (!rx) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 })

    // Tenant isolation
    if (user.role !== 'platform_super_admin' && user.tenant_id !== rx.tenant_id) {
      return NextResponse.json({ error: 'Forbidden (tenant mismatch)' }, { status: 403 })
    }

    // Ownership: only the patient who owns the prescription
    if (user.role !== 'patient' || user.id !== rx.patientId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { action } = await request.json()
    if (!action || (action !== 'accept' && action !== 'reject')) {
      return NextResponse.json({ error: 'Invalid action. Must be "accept" or "reject"' }, { status: 400 })
    }

    // Prevent changes in finalized states
    if (['dispensed', 'completed', 'cancelled'].includes(rx.status)) {
      return NextResponse.json({ error: 'Invalid state' }, { status: 409 })
    }

    // Only allow response from pharmacy_responded
    if (rx.status !== 'pharmacy_responded') {
      return NextResponse.json({ error: 'Invalid state: must be pharmacy_responded' }, { status: 409 })
    }

    const now = new Date().toISOString()

    if (action === 'accept') {
      if (!allowTransition(rx.status as any, 'accepted' as any)) {
        return NextResponse.json({ error: `Invalid state transition from ${rx.status} to accepted` }, { status: 409 })
      }
      const updated = await updatePrescription(rx.id, {
        status: 'accepted',
        patientAcceptedAt: now,
        updatedAt: now,
        lastStatusChangedAt: now,
      })
      return NextResponse.json(updated)
    } else {
      // reject: revert to pending and clear pharmacy assignment
      if (!allowTransition(rx.status as any, 'pending' as any)) {
        return NextResponse.json({ error: `Invalid state transition from ${rx.status} to pending` }, { status: 409 })
      }
      const updated = await updatePrescription(rx.id, {
        status: 'pending',
        pharmacyId: undefined,
        sentToPharmacyAt: undefined,
        updatedAt: now,
        lastStatusChangedAt: now,
      })
      return NextResponse.json(updated)
    }
  } catch (error) {
    console.error('Error processing patient response:', error)
    return NextResponse.json({ error: 'Failed to process patient response' }, { status: 500 })
  }
}