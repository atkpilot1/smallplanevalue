import { createHash, createHmac, timingSafeEqual } from 'node:crypto'

export type AccessRole = 'owner'

const MAX_AGE_SEC = 60 * 60 * 24 * 30

export function accessCodesConfigured(): boolean {
  return configuredCodes().owner.length > 0
}

/** Owner access only. Beta codes no longer grant free valuations. */
export function roleForAccessCode(code: string | null | undefined): AccessRole | null {
  const normalized = (code || '').trim()
  if (!normalized) return null
  const { owner } = configuredCodes()
  if (owner && digestEqual(normalized, owner)) return 'owner'
  return null
}

export function sealAccessToken(role: AccessRole, now = Date.now()): string | null {
  const key = keyFor(role)
  if (!key) return null
  const exp = Math.floor(now / 1000) + MAX_AGE_SEC
  const sig = sign(role, exp, key)
  return `${role}.${exp}.${sig}`
}

export function openAccessToken(token: string | null | undefined, now = Date.now()): AccessRole | null {
  if (!token) return null
  const [role, expRaw, sig] = token.split('.')
  if (role !== 'owner' || !expRaw || !sig) return null
  const exp = Number(expRaw)
  if (!Number.isFinite(exp) || exp * 1000 <= now) return null
  const key = keyFor(role)
  if (!key) return null
  const expected = sign(role, exp, key)
  if (!digestEqual(sig, expected)) return null
  return role
}

export const ACCESS_COOKIE = 'spv_access'
export const ACCESS_COOKIE_MAX_AGE = MAX_AGE_SEC

function configuredCodes() {
  return {
    owner: envValue('SPV_OWNER_CODE'),
  }
}

/** Dynamic lookup so the values stay runtime env vars on Vercel, not build-time blanks. */
function envValue(name: string): string {
  return (process.env[name] || '').trim()
}

function keyFor(role: AccessRole): string {
  return role === 'owner' ? configuredCodes().owner : ''
}

function sign(role: AccessRole, exp: number, key: string): string {
  return createHmac('sha256', key).update(`${role}.${exp}`).digest('base64url')
}

function digestEqual(a: string, b: string): boolean {
  const left = createHash('sha256').update(a).digest()
  const right = createHash('sha256').update(b).digest()
  return timingSafeEqual(left, right)
}
