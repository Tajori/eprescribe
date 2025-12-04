import { NextResponse } from 'next/server';
import { verifyPrescriptionPickup } from '@/lib/store';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const updatedPrescription = verifyPrescriptionPickup(params.id);
    
    if (!updatedPrescription) {
      return NextResponse.json(
        { error: 'Prescription not found' },
        { status: 404 }
      );
    }
    
    return NextResponse.json(updatedPrescription);
  } catch (error) {
    console.error('Error verifying prescription pickup:', error);
    return NextResponse.json(
      { error: 'Failed to verify prescription pickup' },
      { status: 500 }
    );
  }
}