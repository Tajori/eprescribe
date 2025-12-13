import { NextResponse, NextRequest } from 'next/server';
import { getUserById, getPrescriptionById, allowTransition, getPrescriptions, savePrescriptions } from '@/lib/store';
import { verifyQrToken, consumeJti } from '@/lib/token';

// Dev-only auth: expects Authorization: Bearer <userId>
function getAuthUser(request: NextRequest | Request) {
  const auth = (request.headers as any).get('authorization') || '';
  const m = auth.match(/Bearer\s+(.*)/i);
  if (!m) return null;
  const user = getUserById(m[1]);
  return user || null;
}

export async function POST(
  request: NextRequest,
  context: { params: any }
): Promise<Response> {
  try {
    const user = getAuthUser(request);
    if (!user) {
      return NextResponse.json({ ok: false, code: 'UNAUTHORIZED', error: 'Unauthorized' }, { status: 401 });
    }
    if (user.role !== 'pharmacy' || !user.isVerified) {
      return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Pharmacy verification required' }, { status: 403 });
    }

    // Ensure this pharmacy is assigned to the prescription
    const rx = getPrescriptionById(context.params?.id ?? context.params);
    if (!rx) {
      return NextResponse.json({ ok: false, code: 'NOT_FOUND', error: 'Prescription not found' }, { status: 404 });
    }
    if (!rx.pharmacyId || rx.pharmacyId !== user.id) {
      return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Pharmacy not assigned to this prescription' }, { status: 403 });
    }

    const { token } = await request.json();
    if (!token) {
      return NextResponse.json({ ok: false, code: 'BAD_REQUEST', error: 'token is required' }, { status: 400 });
    }

    // Verify signed token
    const verification = verifyQrToken(token);
    if (!verification.ok || !verification.payload) {
      return NextResponse.json({ ok: false, code: 'INVALID_TOKEN', error: 'Invalid or expired token' }, { status: 422 });
    }
    if (verification.payload.rx !== (context.params?.id ?? context.params)) {
      return NextResponse.json({ ok: false, code: 'TOKEN_MISMATCH', error: 'Token does not match prescription' }, { status: 422 });
    }

    // Anti-replay: mark token as used
    consumeJti(verification.payload.jti);

    // Enforce prescription validity (default 30 days)
    const validityDays = typeof rx.prescriptionValidityPeriod === 'number' && rx.prescriptionValidityPeriod > 0
      ? rx.prescriptionValidityPeriod
      : 30;
    const createdAtMs = new Date(rx.createdAt).getTime();
    if (Date.now() > createdAtMs + validityDays * 24 * 60 * 60 * 1000) {
      return NextResponse.json({ ok: false, code: 'EXPIRED', error: 'Prescription expired' }, { status: 422 });
    }

    // Perform state transition to dispensed with centralized rules
    const list = getPrescriptions();
    const idx = list.findIndex(p => p.id === rx.id);
    if (idx === -1) return NextResponse.json({ ok: false, code: 'NOT_FOUND', error: 'Prescription not found' }, { status: 404 });

    const now = new Date().toISOString();

    // If accepted, optionally move to ready_for_pickup before dispensing
    if (list[idx].status === 'accepted' && allowTransition('accepted', 'ready_for_pickup')) {
      list[idx] = {
        ...list[idx],
        status: 'ready_for_pickup',
        readyForPickupAt: now,
        updatedAt: now,
        lastStatusChangedAt: now,
      } as typeof list[number];
    }

    if (!allowTransition(list[idx].status, 'dispensed')) {
      return NextResponse.json({ ok: false, code: 'INVALID_TRANSITION', error: `Invalid state transition from ${list[idx].status} to dispensed` }, { status: 409 });
    }

    list[idx] = {
      ...list[idx],
      status: 'dispensed',
      dispensedAt: now,
      updatedAt: now,
      lastStatusChangedAt: now,
    } as typeof list[number];

    savePrescriptions(list);

    return NextResponse.json({ ok: true, prescription: list[idx] });
  } catch (error) {
    console.error('Error verifying prescription pickup:', error);
    return NextResponse.json(
      { ok: false, code: 'VERIFY_FAILED', error: 'Failed to verify prescription pickup' },
      { status: 500 }
    );
  }
}