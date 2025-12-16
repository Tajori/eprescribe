import { NextResponse } from 'next/server'
import { connectToMongo, findUserByEmail, createUser } from '@/lib/mongo'

// Dev helper: seeds a single admin user without clearing other data.
// Guarded to development env and optional DEV_SEED_TOKEN header.
export async function POST(request: Request): Promise<Response> {
  try {
    if (process.env.NODE_ENV !== 'development') {
      return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Seeding is disabled outside development' }, { status: 403 })
    }

    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)

    const requiredToken = process.env.DEV_SEED_TOKEN
    if (requiredToken) {
      const provided = request.headers.get('x-seed-token')
      if (!provided || provided !== requiredToken) {
        return NextResponse.json({ ok: false, code: 'FORBIDDEN', error: 'Missing or invalid seed token' }, { status: 403 })
      }
    }

    const adminEmail = process.env.DEV_ADMIN_EMAIL || 'admin@test.com'
    const adminPassword = process.env.DEV_ADMIN_PASSWORD || 'password123'

    const existing = await findUserByEmail(adminEmail)
    if (existing) {
      return NextResponse.json({ ok: true, created: false, message: 'Admin already exists', email: adminEmail })
    }

    const id = `admin-${Date.now()}`
    const user = {
      id,
      name: 'Admin User',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    }

    const created = await createUser(user)
    if (!created) {
      return NextResponse.json({ ok: false, code: 'CREATE_FAILED', error: 'Failed to create admin user' }, { status: 500 })
    }

    return NextResponse.json({ ok: true, created: true, user: created })
  } catch (error) {
    console.error('Admin seed error:', error)
    return NextResponse.json({ ok: false, code: 'SEED_FAILED', error: 'Admin seed operation failed' }, { status: 500 })
  }
}
