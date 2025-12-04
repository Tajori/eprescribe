import { NextResponse } from 'next/server';
import { getNearbyPharmacies } from '@/lib/store';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const lat = parseFloat(searchParams.get('lat') || '0');
    const lng = parseFloat(searchParams.get('lng') || '0');
    const radius = parseFloat(searchParams.get('radius') || '10');
    
    if (isNaN(lat) || isNaN(lng)) {
      return NextResponse.json(
        { error: 'Invalid latitude or longitude parameters' },
        { status: 400 }
      );
    }
    
    const nearbyPharmacies = getNearbyPharmacies(lat, lng, radius);
    
    return NextResponse.json(nearbyPharmacies);
  } catch (error) {
    console.error('Error fetching nearby pharmacies:', error);
    return NextResponse.json(
      { error: 'Failed to fetch nearby pharmacies' },
      { status: 500 }
    );
  }
}