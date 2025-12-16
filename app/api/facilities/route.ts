import { NextRequest, NextResponse } from 'next/server'
import { connectToMongo, facilitiesCollection } from '@/lib/mongo'
import { getAuthUser } from '@/lib/auth'

export async function GET() {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)
    // Note: GET uses request context for tenant scoping; fallback to platform view
    // In app router, we don't have request param here; simple global list for now
    const list = await facilitiesCollection().find({}).toArray()
    return NextResponse.json({ facilities: list })
  } catch (err) {
    console.error('GET /api/facilities error', err)
    return NextResponse.json({ error: 'Failed to load facilities' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)
    const authUser = await getAuthUser(request)
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (authUser.role !== 'platform_super_admin' && authUser.role !== 'tenant_admin' && authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const { name, location, licenseNumber, isVerified, organization_id } = body || {}
    if (!name || !location) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const code = `FAC-${name.replace(/\s+/g, '-').toUpperCase().slice(0, 10)}-${Date.now()}`
    const facility = {
      id: `facility-${Date.now()}`,
      name,
      code,
      location,
      licenseNumber: licenseNumber || undefined,
      isVerified: !!isVerified,
      tenant_id: authUser.role === 'platform_super_admin' ? (body.tenant_id || 'tenant-default') : authUser.tenant_id,
      organization_id: organization_id || undefined,
    }

    await facilitiesCollection().insertOne(facility)
    return NextResponse.json({ success: true, facility })
  } catch (err) {
    console.error('POST /api/facilities error', err)
    return NextResponse.json({ error: 'Failed to create facility' }, { status: 500 })
  }
}
