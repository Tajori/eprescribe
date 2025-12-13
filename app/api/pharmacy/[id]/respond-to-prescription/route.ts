import { NextResponse, NextRequest } from 'next/server';
import { getUserById, getPrescriptionById, getPrescriptions, savePrescriptions, allowTransition } from '@/lib/store';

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
) {
  try {
    const user = getAuthUser(request);
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'pharmacy' || !user.isVerified) {
      return NextResponse.json({ error: 'Forbidden: verified pharmacy required' }, { status: 403 });
    }
    if (user.id !== context.params?.id && user.id !== context.params) {
      return NextResponse.json({ error: 'Forbidden: pharmacy id mismatch' }, { status: 403 });
    }

    const body = await request.json();
    const { prescriptionId } = body || {};
    if (!prescriptionId) {
      return NextResponse.json({ error: 'prescriptionId is required' }, { status: 400 });
    }

    const rx = getPrescriptionById(prescriptionId);
    if (!rx) {
      return NextResponse.json({ error: 'Prescription not found' }, { status: 404 });
    }

    // Ensure this pharmacy is assigned and state is correct
    if (!rx.pharmacyId || rx.pharmacyId !== user.id) {
      return NextResponse.json({ error: 'Forbidden: prescription not assigned to this pharmacy' }, { status: 403 });
    }
    if (rx.status !== 'sent_to_pharmacy') {
      return NextResponse.json({ error: 'Invalid state: must be sent_to_pharmacy' }, { status: 409 });
    }

    // Transition to pharmacy_responded using state machine
    const list = getPrescriptions();
    const idx = list.findIndex(p => p.id === rx.id);
    if (idx === -1) {
      return NextResponse.json({ error: 'Prescription not found' }, { status: 404 });
    }
    if (!allowTransition(list[idx].status as any, 'pharmacy_responded' as any)) {
      return NextResponse.json({ error: `Invalid state transition from ${list[idx].status} to pharmacy_responded` }, { status: 409 });
    }
    const now = new Date().toISOString();
    const updated = {
      ...list[idx],
      status: 'pharmacy_responded' as const,
      pharmacyRespondedAt: now,
      updatedAt: now,
      lastStatusChangedAt: now
    };
    list[idx] = updated;
    savePrescriptions(list);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error responding to prescription:', error);
    return NextResponse.json(
      { error: 'Failed to respond to prescription' },
      { status: 500 }
    );
  }
}