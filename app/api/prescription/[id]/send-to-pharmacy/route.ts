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

    const { pharmacyId } = await request.json();
    if (!pharmacyId) {
      return NextResponse.json({ error: 'Pharmacy ID is required' }, { status: 400 });
    }

    const rx = getPrescriptionById(context.params?.id ?? context.params);
    if (!rx) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 });

    // Ownership: patient owner or prescribing doctor
    const isOwner = (user.role === 'patient' && user.id === rx.patientId) || (user.role === 'doctor' && user.id === rx.doctorId);
    if (!isOwner) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    // Validate target pharmacy
    const targetPharmacy = getUserById(pharmacyId);
    if (!targetPharmacy || targetPharmacy.role !== 'pharmacy' || !targetPharmacy.isVerified) {
      return NextResponse.json({ error: 'Invalid or unverified pharmacy' }, { status: 422 });
    }

    // Validate status for transition
    if (['dispensed', 'completed', 'cancelled'].includes(rx.status)) {
      return NextResponse.json({ error: 'Invalid state for sending to pharmacy' }, { status: 409 });
    }
    if (!allowTransition(rx.status as any, 'sent_to_pharmacy' as any)) {
      return NextResponse.json({ error: `Invalid state transition from ${rx.status} to sent_to_pharmacy` }, { status: 409 });
    }

    // Update prescription
    const list = getPrescriptions();
    const idx = list.findIndex(p => p.id === rx.id);
    if (idx === -1) return NextResponse.json({ error: 'Prescription not found' }, { status: 404 });

    const now = new Date().toISOString();
    const updated = {
      ...list[idx],
      pharmacyId: targetPharmacy.id,
      status: 'sent_to_pharmacy' as const,
      sentToPharmacyAt: now,
      updatedAt: now,
      lastStatusChangedAt: now
    };

    list[idx] = updated;
    savePrescriptions(list);

    return NextResponse.json(updated);
  } catch (error) {
    console.error('Error sending prescription to pharmacy:', error);
    return NextResponse.json(
      { error: 'Failed to send prescription to pharmacy' },
      { status: 500 }
    );
  }
}