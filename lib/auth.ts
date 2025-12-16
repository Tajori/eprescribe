import jwt from 'jsonwebtoken'
import { NextRequest } from 'next/server'
import { findUserById } from './mongo'

const SECRET = process.env.JWT_SECRET
if (!SECRET) throw new Error("JWT_SECRET is required")
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h'

export interface JwtPayload {
  user_id: string
  role: string
  tenant_id: string
  facilityIds?: string[]
  iat?: number
  exp?: number
}

export function signJwt(payload: Omit<JwtPayload, 'iat' | 'exp'>) {
  return jwt.sign(payload as any, SECRET, { expiresIn: EXPIRES_IN })
}

export function verifyJwt(token: string): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, SECRET) as JwtPayload
    return decoded
  } catch (err) {
    return null
  }
}

// Helper for API routes: returns user object from Mongo + jwt payload
export async function getAuthUser(request: NextRequest) {
  const auth = (request.headers as any).get('authorization') || ''
  const m = auth.match(/Bearer\s+(.*)/i)
  if (!m) return null
  const token = m[1]
  const payload = verifyJwt(token)
  if (!payload) return null
  const user = await findUserById(payload.user_id)
  if (!user) return null
  // attach tenant from token if present
  return { ...user, tenant_id: payload.tenant_id, facilityIds: payload.facilityIds || user.facilityIds }
}

export default {
  signJwt,
  verifyJwt,
  getAuthUser,
}

// Convenience guards
export async function requireAuth(request: NextRequest) {
  const user = await getAuthUser(request)
  if (!user) throw new Error('UNAUTHORIZED')
  return user
}

export async function requireRole(request: NextRequest, roles: string | string[]) {
  const user = await requireAuth(request)
  const arr = Array.isArray(roles) ? roles : [roles]
  if (!arr.includes((user as any).role)) throw new Error('FORBIDDEN')
  return user
}

export async function requireTenant(user: any, tenantId: string) {
  if (user.role === 'platform_super_admin') return true
  return user.tenant_id === tenantId
}
