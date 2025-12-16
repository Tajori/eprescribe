import { NextResponse, NextRequest } from 'next/server'
import { connectToMongo, findUserByEmail, createUser } from '@/lib/mongo'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, email, password, role } = body
    if (!name || !email || !password || !role) return NextResponse.json({ error: 'Missing fields' }, { status: 400 })

    // connect to mongo using env
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)

    // Disallow self-registration for doctors
    if (role === 'doctor') {
      return NextResponse.json({ error: 'Doctors must be registered by admin' }, { status: 422 })
    }

    const existing = await findUserByEmail(email)
    if (existing) return NextResponse.json({ error: 'Email exists' }, { status: 409 })

    // generate id similar to existing system
    const id = `${role}-${Date.now()}`
    const user = { id, name, email, password, role }
    const created = await createUser(user)
    if (!created) return NextResponse.json({ error: 'Failed to create user' }, { status: 500 })

    return NextResponse.json({ success: true, user: created })
  } catch (err) {
    console.error('Register error', err)
    return NextResponse.json({ error: 'Registration failed' }, { status: 500 })
  }
}
