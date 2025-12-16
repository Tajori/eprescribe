import { NextRequest, NextResponse } from 'next/server'
import { connectToMongo, facilitiesCollection, usersCollection, findUserByEmail, createUser, findUserById } from '@/lib/mongo'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const facilityId = params.id
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)
    const authUser = await getAuthUser(request)
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const facility = await facilitiesCollection().findOne({ id: facilityId })
    if (!facility) return NextResponse.json({ error: 'Facility not found' }, { status: 404 })

    // Tenant and role enforcement
    const sameTenant = authUser.tenant_id === facility.tenant_id
    const isFacilityRoleMatch = authUser.role === 'facility' && authUser.facilityId === facilityId
    const allowedRoles = ['platform_super_admin', 'tenant_admin', 'admin']
    const allowed = authUser.role === 'platform_super_admin' || (sameTenant && (allowedRoles.includes(authUser.role) || isFacilityRoleMatch))
    if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const cursor = usersCollection().find({ role: 'doctor', tenant_id: facility.tenant_id, facilityIds: { $in: [facilityId] } })
    const docs = await cursor.toArray()
    const safe = docs.map(d => {
      const { password, ...rest } = d as any
      return rest
    })
    return NextResponse.json({ doctors: safe })
  } catch (err) {
    console.error('GET /api/facilities/[id]/doctors', err)
    return NextResponse.json({ error: 'Failed to fetch doctors' }, { status: 500 })
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const facilityId = params.id
    const body = await request.json()
    const { name, email, password } = body || {}
    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)
    const authUser = await getAuthUser(request)
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const facility = await facilitiesCollection().findOne({ id: facilityId })
    if (!facility) return NextResponse.json({ error: 'Facility not found' }, { status: 404 })

    // Tenant and role enforcement
    const sameTenant = authUser.tenant_id === facility.tenant_id
    const isFacilityRoleMatch = authUser.role === 'facility' && authUser.facilityId === facilityId
    const allowedRoles = ['platform_super_admin', 'tenant_admin', 'admin']
    const allowed = authUser.role === 'platform_super_admin' || (sameTenant && (allowedRoles.includes(authUser.role) || isFacilityRoleMatch))
    if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const existing = await findUserByEmail(email)
    if (existing) {
      // Link existing doctor to facility
      const user = existing as any
      if (user.role !== 'doctor') {
        return NextResponse.json({ error: 'User exists and is not a doctor' }, { status: 409 })
      }
      // Reject cross-tenant linking
      if (user.tenant_id && user.tenant_id !== facility.tenant_id) {
        return NextResponse.json({ error: 'Cannot link doctor from different tenant' }, { status: 403 })
      }
      // If user has no tenant, set it to facility tenant
      const facilityIds = Array.isArray(user.facilityIds) ? user.facilityIds : []
      const updateOps: any = {}
      if (!user.tenant_id) updateOps.tenant_id = facility.tenant_id
      if (!facilityIds.includes(facilityId)) {
        facilityIds.push(facilityId)
        updateOps.facilityIds = facilityIds
      }
      if (Object.keys(updateOps).length > 0) {
        await usersCollection().updateOne({ email }, { $set: updateOps })
      }
      const { password: _p, ...rest } = await findUserByEmail(email) as any
      return NextResponse.json({ success: true, user: rest })
    }

    // Create new doctor linked to facility
    const id = `doctor-${Date.now()}`
    const doctorCode = `DOC-${Math.random().toString(36).slice(2,8).toUpperCase()}`
    const newUser = {
      id,
      name,
      email,
      password,
      role: 'doctor',
      facilityIds: [facilityId],
      doctorCode,
      tenant_id: facility.tenant_id
    }

    const created = await createUser(newUser)
    if (!created) return NextResponse.json({ error: 'Failed to create doctor' }, { status: 500 })
    return NextResponse.json({ success: true, user: created })
  } catch (err) {
    console.error('POST /api/facilities/[id]/doctors', err)
    return NextResponse.json({ error: 'Failed to create/link doctor' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const facilityId = params.id
    const body = await request.json()
    const { doctorId } = body || {}
    if (!doctorId) return NextResponse.json({ error: 'Missing doctorId' }, { status: 400 })

    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)
    const authUser = await getAuthUser(request)
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const facility = await facilitiesCollection().findOne({ id: facilityId })
    if (!facility) return NextResponse.json({ error: 'Facility not found' }, { status: 404 })

    // Tenant and role enforcement
    const sameTenant = authUser.tenant_id === facility.tenant_id
    const isFacilityRoleMatch = authUser.role === 'facility' && authUser.facilityId === facilityId
    const allowedRoles = ['platform_super_admin', 'tenant_admin', 'admin']
    const allowed = authUser.role === 'platform_super_admin' || (sameTenant && (allowedRoles.includes(authUser.role) || isFacilityRoleMatch))
    if (!allowed) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const user = await findUserById(doctorId)
    if (!user) return NextResponse.json({ error: 'Doctor not found' }, { status: 404 })
    if ((user as any).role !== 'doctor') return NextResponse.json({ error: 'User is not a doctor' }, { status: 400 })
    // Prevent modifying cross-tenant doctor
    if ((user as any).tenant_id && (user as any).tenant_id !== facility.tenant_id) {
      return NextResponse.json({ error: 'Doctor belongs to different tenant' }, { status: 403 })
    }

    // Remove facilityId from facilityIds array
    const facilityIds = Array.isArray((user as any).facilityIds) ? (user as any).facilityIds.filter((f: string) => f !== facilityId) : []
    await usersCollection().updateOne({ id: doctorId }, { $set: { facilityIds } })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('DELETE /api/facilities/[id]/doctors', err)
    return NextResponse.json({ error: 'Failed to remove doctor' }, { status: 500 })
  }
}
