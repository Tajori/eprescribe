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
    if (user.role !== 'pharmacy' || !user.isVerified) {
      return NextResponse.json({ error: 'Forbidden: verified pharmacy required' }, { status: 403 })
    }
    if (user.id !== context.params?.id && user.id !== context.params) {
      return NextResponse.json({ error: 'Forbidden: pharmacy id mismatch' }, { status: 403 })
    }

    const body = await request.json()
    const { prescriptionId } = body || {}
    if (!prescriptionId) return NextResponse.json({ error: 'prescriptionId is required' }, { status: 400 })

    const rx = await getPrescriptionById(prescriptionId)
    if (!rx) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 })

    // Tenant isolation
    if (user.role !== 'platform_super_admin' && user.tenant_id !== rx.tenant_id) {
      return NextResponse.json({ error: 'Forbidden (tenant mismatch)' }, { status: 403 })
    }

    // Ensure this pharmacy is assigned and state is correct
    if (!rx.pharmacyId || rx.pharmacyId !== user.id) {
      return NextResponse.json({ error: 'Forbidden: prescription not assigned to this pharmacy' }, { status: 403 })
    }
    if (rx.status !== 'sent_to_pharmacy') {
      return NextResponse.json({ error: 'Invalid state: must be sent_to_pharmacy' }, { status: 409 })
    }

    if (!allowTransition(rx.status as any, 'pharmacy_responded' as any)) {
      return NextResponse.json({ error: `Invalid state transition from ${rx.status} to pharmacy_responded` }, { status: 409 })
    }
    const now = new Date().toISOString()
    const updated = await updatePrescription(rx.id, {
      status: 'pharmacy_responded',
      pharmacyRespondedAt: now,
      updatedAt: now,
      lastStatusChangedAt: now,
    })

    return NextResponse.json(updated)
  } catch (error) {
    console.error('Error responding to prescription:', error)
    return NextResponse.json({ error: 'Failed to respond to prescription' }, { status: 500 })
  }
}