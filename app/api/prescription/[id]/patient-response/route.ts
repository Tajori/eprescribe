import { NextResponse } from 'next/server';
import { acceptPharmacyResponse } from '@/lib/store';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const { action } = await request.json();
    
    if (action === 'accept') {
      const updatedPrescription = acceptPharmacyResponse(params.id);
      
      if (!updatedPrescription) {
        return NextResponse.json(
          { error: 'Prescription not found' },
          { status: 404 }
        );
      }
      
      return NextResponse.json(updatedPrescription);
    } else if (action === 'reject') {
      // In a real implementation, you might want to implement rejection logic
      // For now, we'll just return a success response
      return NextResponse.json({ 
        message: 'Prescription response rejected',
        prescriptionId: params.id 
      });
    } else {
      return NextResponse.json(
        { error: 'Invalid action. Must be "accept" or "reject"' },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error('Error processing patient response:', error);
    return NextResponse.json(
      { error: 'Failed to process patient response' },
      { status: 500 }
    );
  }
}