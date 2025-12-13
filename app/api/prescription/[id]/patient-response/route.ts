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

    const rx = getPrescriptionById(context.params?.id ?? context.params);
    if (!rx) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 });

    // Ownership: only the patient who owns the prescription
    if (user.role !== 'patient' || user.id !== rx.patientId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { action } = await request.json();
    if (!action || (action !== 'accept' && action !== 'reject')) {
      return NextResponse.json({ error: 'Invalid action. Must be "accept" or "reject"' }, { status: 400 });
    }

    // Prevent changes in finalized states
    if (['dispensed', 'completed', 'cancelled'].includes(rx.status)) {
      return NextResponse.json({ error: 'Invalid state' }, { status: 409 });
    }

    // Only allow response from pharmacy_responded
    if (rx.status !== 'pharmacy_responded') {
      return NextResponse.json({ error: 'Invalid state: must be pharmacy_responded' }, { status: 409 });
    }

    const list = getPrescriptions();
    const idx = list.findIndex(p => p.id === rx.id);
    if (idx === -1) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 });

    const now = new Date().toISOString();

    if (action === 'accept') {
      if (!allowTransition(list[idx].status as any, 'accepted' as any)) {
        return NextResponse.json({ error: `Invalid state transition from ${list[idx].status} to accepted` }, { status: 409 });
      }
      const updated = {
        ...list[idx],
        status: 'accepted' as const,
        patientAcceptedAt: now,
        updatedAt: now,
        lastStatusChangedAt: now
      };
      list[idx] = updated;
      savePrescriptions(list);
      return NextResponse.json(updated);
    } else {
      // reject: revert to pending and clear pharmacy assignment
      if (!allowTransition(list[idx].status as any, 'pending' as any)) {
        return NextResponse.json({ error: `Invalid state transition from ${list[idx].status} to pending` }, { status: 409 });
      }
      const updated = {
        ...list[idx],
        status: 'pending' as const,
        pharmacyId: undefined,
        sentToPharmacyAt: undefined,
        updatedAt: now,
        lastStatusChangedAt: now
      };
      list[idx] = updated;
      savePrescriptions(list);
      return NextResponse.json(updated);
    }
  } catch (error) {
    console.error('Error processing patient response:', error);
    return NextResponse.json(
      { error: 'Failed to process patient response' },
      { status: 500 }
    );
  }
}