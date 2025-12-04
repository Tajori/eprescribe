import { NextResponse } from 'next/server';
import { respondToPrescription } from '@/lib/store';

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const responseData = await request.json();
    
    // Add pharmacyId from params to the response data
    const responseWithPharmacyId = {
      ...responseData,
      pharmacyId: params.id
    };
    
    const newResponse = respondToPrescription(responseWithPharmacyId);
    
    return NextResponse.json(newResponse);
  } catch (error) {
    console.error('Error responding to prescription:', error);
    return NextResponse.json(
      { error: 'Failed to respond to prescription' },
      { status: 500 }
    );
  }
}