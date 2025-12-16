import { NextResponse, NextRequest } from 'next/server'
import { connectToMongo, usersCollection, findUserByEmail, createUser, getUserById } from '@/lib/mongo'
import { getAuthUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)
    const authUser = await getAuthUser(request)
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const url = new URL(request.url)
    const facilityId = url.searchParams.get('facilityId')
    const role = url.searchParams.get('role')

    const filter: any = {}
    if (role) filter.role = role
    if (facilityId) filter.facilityIds = facilityId

    // Tenant scoping: platform_super_admin can query all, others limited
    if (authUser.role !== 'platform_super_admin') {
      filter.tenant_id = authUser.tenant_id
    }

    const cursor = usersCollection().find(filter)
    const list = await cursor.toArray()
    const safe = list.map((u: any) => {
      const { password, ...rest } = u
      return rest
    })
    return NextResponse.json({ users: safe })
  } catch (err) {
    console.error('GET /api/users error', err)
    return NextResponse.json({ error: 'Failed to fetch users' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, role, facilityId } = body || {}
    if (!name || !email || !password || !role) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)

    const authUser = await getAuthUser(request)
    if (!authUser) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    // Only admin roles may create users
    if (authUser.role !== 'platform_super_admin' && authUser.role !== 'tenant_admin' && authUser.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const existing = await findUserByEmail(email)
    if (existing) return NextResponse.json({ error: 'Email exists' }, { status: 409 })

    const id = `${role}-${Date.now()}`
    const doctorCode = role === 'doctor' ? `DOC-${Math.random().toString(36).slice(2, 8).toUpperCase()}` : undefined
    const tenant_id = authUser.role === 'platform_super_admin' ? (body.tenant_id || 'tenant-default') : authUser.tenant_id
    const user = {
      id,
      name,
      email,
      password,
      role,
      facilityId,
      facilityIds: facilityId ? [facilityId] : [],
      tenant_id,
      ...(doctorCode ? { doctorCode } : {}),
    }
    const created = await createUser(user)
    if (!created) return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })

    return NextResponse.json({ success: true, user: created })
  } catch (err) {
    console.error('POST /api/users error', err)
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })
  }
}
