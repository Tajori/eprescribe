import { NextResponse, NextRequest } from 'next/server'
import { connectToMongo, verifyUser } from '@/lib/mongo'
import { signJwt } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body
    if (!email || !password) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)

    const user = await verifyUser(email, password)
    if (!user) return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 })

    const tenant_id = (user as any).tenant_id || 'tenant-default'
    const facilityIds = (user as any).facilityIds || []
    const token = signJwt({ user_id: user.id, role: user.role, tenant_id, facilityIds })

    return NextResponse.json({ success: true, token, user })
  } catch (err) {
    console.error('Login error', err)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
