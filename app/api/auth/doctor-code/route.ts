import { NextResponse } from 'next/server'
import { connectToMongo, usersCollection } from '@/lib/mongo'

export async function POST(request: Request) {
  try {
    const { doctorCode, name } = await request.json()
    if (!doctorCode) {
      return NextResponse.json({ error: 'Missing doctorCode' }, { status: 400 })
    }

    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/eprescribe'
    await connectToMongo(uri)

    const filter: any = { role: 'doctor', doctorCode }
    const doctor = await usersCollection().findOne(filter)
    if (!doctor) {
      return NextResponse.json({ error: 'Invalid code' }, { status: 401 })
    }

    if (name && doctor.name && doctor.name.toLowerCase().trim() !== String(name).toLowerCase().trim()) {
      return NextResponse.json({ error: 'Name does not match' }, { status: 401 })
    }

    const { password, ...safe } = doctor as any
    return NextResponse.json({ success: true, user: safe, facilityIds: safe.facilityIds || [] })
  } catch (err) {
    console.error('Doctor code login error', err)
    return NextResponse.json({ error: 'Login failed' }, { status: 500 })
  }
}
