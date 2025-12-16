import { createHmac, randomBytes } from 'crypto'

// Base64url helpers
function base64url(input: Buffer | string): string {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input)
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_')
}

function base64urlDecode(input: string): Buffer {
  // Pad base64 string
  let b64 = input.replace(/-/g, '+').replace(/_/g, '/')
  const pad = b64.length % 4
  if (pad) b64 += '='.repeat(4 - pad)
  return Buffer.from(b64, 'base64')
}

// In-memory replay protection store (server-only, dev use)
const USED_JTIS = new Set<string>()

export interface QrPayload {
  rx: string
  exp: number // epoch ms
  jti: string
  tenant_id?: string
  // Optional pharmacy binding can be added later: ph: string
}

function getSecret(): string {
  return process.env.QR_TOKEN_SECRET || 'DEV_ONLY_WEAK_QR_SECRET_CHANGE_ME'
}

export function signQrPayload(payload: QrPayload): string {
  const header = { alg: 'HS256', typ: 'QR' }
  const encHeader = base64url(JSON.stringify(header))
  const encPayload = base64url(JSON.stringify(payload))
  const data = `${encHeader}.${encPayload}`
  const sig = createHmac('sha256', getSecret()).update(data).digest()
  const encSig = base64url(sig)
  return `${data}.${encSig}`
}

export function verifyQrToken(token: string): { ok: boolean; payload?: QrPayload; error?: string } {
  const parts = token.split('.')
  if (parts.length !== 3) return { ok: false, error: 'invalid_format' }
  const [encHeader, encPayload, encSig] = parts
  const data = `${encHeader}.${encPayload}`
  const expected = createHmac('sha256', getSecret()).update(data).digest()
  const provided = base64urlDecode(encSig)
  if (!expected.equals(provided)) return { ok: false, error: 'bad_signature' }

  try {
    const payload = JSON.parse(base64urlDecode(encPayload).toString('utf8')) as QrPayload
    if (typeof payload.rx !== 'string' || typeof payload.exp !== 'number' || typeof payload.jti !== 'string') {
      return { ok: false, error: 'bad_payload' }
    }
    if (Date.now() > payload.exp) return { ok: false, error: 'expired' }
    if (USED_JTIS.has(payload.jti)) return { ok: false, error: 'replayed' }
    return { ok: true, payload }
  } catch {
    return { ok: false, error: 'bad_payload' }
  }
}

export function consumeJti(jti: string) {
  USED_JTIS.add(jti)
}

export function newQrPayload(rx: string, tenant_id?: string, ttlMs: number = 15 * 60 * 1000): QrPayload {
  return {
    rx,
    tenant_id,
    exp: Date.now() + ttlMs,
    jti: randomBytes(16).toString('hex'),
  }
}
