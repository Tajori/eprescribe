import { NextResponse, NextRequest } from 'next/server';
import { getAuthUser } from '@/lib/auth'
import { getPrescriptionById, updatePrescription } from '@/lib/mongo'
import { verifyQrToken, consumeJti } from '@/lib/token'
import { allowTransition } from '@/lib/store'

export async function POST(
	request: NextRequest,
	context: { params: any }
): Promise<Response> {
	try {
		const user = await getAuthUser(request)
		if (!user) return NextResponse.json({ ok: false, code: 'UNAUTHORIZED', error: 'Unauthorized' }, { status: 401 })
		if (user.role !== 'pharmacy' || !user.isVerified) {
			return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Pharmacy verification required' }, { status: 403 })
		}

		const id = context.params?.id ?? context.params
		const rx = await getPrescriptionById(id)
		if (!rx) return NextResponse.json({ ok: false, code: 'NOT_FOUND', error: 'Prescription not found' }, { status: 404 })

		// Tenant isolation
		if (user.role !== 'platform_super_admin' && user.tenant_id !== rx.tenant_id) {
			return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Forbidden (tenant mismatch)' }, { status: 403 })
		}

		// Ensure this pharmacy is assigned to the prescription
		if (!rx.pharmacyId || rx.pharmacyId !== user.id) {
			return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Pharmacy not assigned to this prescription' }, { status: 403 })
		}

		const { token } = await request.json()
		if (!token) return NextResponse.json({ ok: false, code: 'BAD_REQUEST', error: 'token is required' }, { status: 400 })

		// Verify signed token
		const verification = verifyQrToken(token)
		if (!verification.ok || !verification.payload) {
			return NextResponse.json({ ok: false, code: 'INVALID_TOKEN', error: 'Invalid or expired token' }, { status: 422 })
		}
		if (verification.payload.rx !== id) {
			return NextResponse.json({ ok: false, code: 'TOKEN_MISMATCH', error: 'Token does not match prescription' }, { status: 422 })
		}

		// Tenant check in token
		if (verification.payload.tenant_id && verification.payload.tenant_id !== rx.tenant_id) {
			return NextResponse.json({ ok: false, code: 'TOKEN_TENANT_MISMATCH', error: 'Token tenant mismatch' }, { status: 403 })
		}

		// Anti-replay: mark token as used
		consumeJti(verification.payload.jti)

		// Enforce prescription validity (default 30 days)
		const validityDays = typeof rx.prescriptionValidityPeriod === 'number' && rx.prescriptionValidityPeriod > 0
			? rx.prescriptionValidityPeriod
			: 30
		const createdAtMs = new Date(rx.createdAt).getTime()
		if (Date.now() > createdAtMs + validityDays * 24 * 60 * 60 * 1000) {
			return NextResponse.json({ ok: false, code: 'EXPIRED', error: 'Prescription expired' }, { status: 422 })
		}

		// Perform state transition to dispensed with centralized rules
		const now = new Date().toISOString()
		let updated = rx

		// If accepted, optionally move to ready_for_pickup before dispensing
		if (rx.status === 'accepted' && allowTransition('accepted', 'ready_for_pickup')) {
			updated = await updatePrescription(rx.id, {
				status: 'ready_for_pickup',
				readyForPickupAt: now,
				updatedAt: now,
				lastStatusChangedAt: now,
			})
		}

		if (!allowTransition(updated.status, 'dispensed')) {
			return NextResponse.json({ ok: false, code: 'INVALID_TRANSITION', error: `Invalid state transition from ${updated.status} to dispensed` }, { status: 409 })
		}

		updated = await updatePrescription(updated.id, {
			status: 'dispensed',
			dispensedAt: now,
			updatedAt: now,
			lastStatusChangedAt: now,
		})

		return NextResponse.json({ ok: true, prescription: updated })
	} catch (error) {
		console.error('Error verifying prescription pickup:', error)
		return NextResponse.json({ ok: false, code: 'VERIFY_FAILED', error: 'Failed to verify prescription pickup' }, { status: 500 })
	}
}

