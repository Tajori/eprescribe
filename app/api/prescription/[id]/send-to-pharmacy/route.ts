import { NextResponse } from 'next/server';
import { sendPrescriptionToPharmacy } from '@/lib/store';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { pharmacyId } = await request.json();
    
    if (!pharmacyId) {
      return NextResponse.json(
        { error: 'Pharmacy ID is required' },
        { status: 400 }
      );
    }
    
    const updatedPrescription = sendPrescriptionToPharmacy(params.id, pharmacyId);
    
    if (!updatedPrescription) {
      return NextResponse.json(
        { error: 'Prescription not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(updatedPrescription);
  } catch (error) {
    console.error('Error sending prescription to pharmacy:', error);
    return NextResponse.json(
      { error: 'Failed to send prescription to pharmacy' },
      { status: 500 }
    );
  }
}