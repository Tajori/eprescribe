import { NextResponse, NextRequest } from 'next/server'
import { getAuthUser } from '@/lib/auth'
import { getPrescriptionById } from '@/lib/mongo'
import { newQrPayload, signQrPayload } from '@/lib/token'

function isExpired(createdAt: string, validityDays?: number): boolean {
  const days = typeof validityDays === 'number' && validityDays > 0 ? validityDays : 30
  const createdMs = new Date(createdAt).getTime()
  return Date.now() > createdMs + days * 24 * 60 * 60 * 1000
}

export async function POST(
  request: NextRequest,
  context: { params: any }
): Promise<Response> {
  try {
    const user = await getAuthUser(request)
    if (!user) return NextResponse.json({ ok: false, code: 'UNAUTHORIZED', error: 'Unauthorized' }, { status: 401 })

    const id = context.params?.id ?? context.params
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      return NextResponse.json({ ok: false, code: 'BAD_PARAMS', error: 'Invalid prescription id' }, { status: 400 })
    }

    const rx = await getPrescriptionById(id)
    if (!rx) return NextResponse.json({ ok: false, code: 'NOT_FOUND', error: 'Prescription not found' }, { status: 404 })

    // Tenant isolation
    if (user.role !== 'platform_super_admin' && user.tenant_id !== rx.tenant_id) {
      return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Forbidden (tenant mismatch)' }, { status: 403 })
    }

    // Ownership: allow patient owner, or prescribing doctor (optional)
    const isOwner = (user.role === 'patient' && user.id === rx.patientId) || (user.role === 'doctor' && user.id === rx.doctorId)
    if (!isOwner && user.role !== 'platform_super_admin') return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Forbidden' }, { status: 403 })

    // State: only allow when accepted or ready_for_pickup
    if (!(rx.status === 'accepted' || rx.status === 'ready_for_pickup')) {
      return NextResponse.json({ ok: false, code: 'INVALID_STATE', error: 'Must be accepted or ready_for_pickup' }, { status: 409 })
    }

    // Expiry check based on prescription validity
    if (isExpired(rx.createdAt, rx.prescriptionValidityPeriod)) {
      return NextResponse.json({ ok: false, code: 'EXPIRED', error: 'Prescription expired' }, { status: 422 })
    }

    // Issue short-lived QR token (default 15 minutes) — embed tenant_id
    const payload = newQrPayload(rx.id, rx.tenant_id)
    const token = signQrPayload(payload)

    return NextResponse.json({ ok: true, token, exp: payload.exp })
  } catch (err) {
    console.error('Error issuing QR token:', err)
    return NextResponse.json({ ok: false, code: 'QR_ISSUE_FAILED', error: 'Failed to issue QR token' }, { status: 500 })
  }
}
