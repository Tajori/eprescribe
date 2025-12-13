import { NextResponse, NextRequest } from 'next/server'
import { getUserById, getPrescriptionById } from '@/lib/store'
import { newQrPayload, signQrPayload } from '@/lib/token'

// Dev-only auth: expects Authorization: Bearer <userId>
function getAuthUser(request: NextRequest | Request) {
  const auth = (request.headers as any).get('authorization') || ''
  const m = auth.match(/Bearer\s+(.*)/i)
  if (!m) return null
  const user = getUserById(m[1])
  return user || null
}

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
    const user = getAuthUser(request)
    if (!user) return NextResponse.json({ ok: false, code: 'UNAUTHORIZED', error: 'Unauthorized' }, { status: 401 })

    const id = context.params?.id ?? context.params
    if (!id || typeof id !== 'string' || id.trim().length === 0) {
      return NextResponse.json({ ok: false, code: 'BAD_PARAMS', error: 'Invalid prescription id' }, { status: 400 })
    }

    const rx = getPrescriptionById(id)
    if (!rx) return NextResponse.json({ ok: false, code: 'NOT_FOUND', error: 'Prescription not found' }, { status: 404 })

    // Ownership: allow patient owner, or prescribing doctor (optional)
    const isOwner = (user.role === 'patient' && user.id === rx.patientId) || (user.role === 'doctor' && user.id === rx.doctorId)
    if (!isOwner) return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Forbidden' }, { status: 403 })

    // State: only allow when accepted or ready_for_pickup
    if (!(rx.status === 'accepted' || rx.status === 'ready_for_pickup')) {
      return NextResponse.json({ ok: false, code: 'INVALID_STATE', error: 'Must be accepted or ready_for_pickup' }, { status: 409 })
    }

    // Expiry check based on prescription validity
    if (isExpired(rx.createdAt, rx.prescriptionValidityPeriod)) {
      return NextResponse.json({ ok: false, code: 'EXPIRED', error: 'Prescription expired' }, { status: 422 })
    }

    // Issue short-lived QR token (default 15 minutes)
    const payload = newQrPayload(rx.id)
    const token = signQrPayload(payload)

    return NextResponse.json({ ok: true, token, exp: payload.exp })
  } catch (err) {
    console.error('Error issuing QR token:', err)
    return NextResponse.json({ ok: false, code: 'QR_ISSUE_FAILED', error: 'Failed to issue QR token' }, { status: 500 })
  }
}
