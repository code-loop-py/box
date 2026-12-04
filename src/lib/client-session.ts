import { SESSION_COOKIE } from '@/lib/constants'

/**
 * El JWT vive en una cookie legible por JavaScript porque las llamadas al
 * backend se hacen directo desde el navegador. La cookie sigue existiendo para
 * que `proxy.ts` pueda proteger las rutas en navegaciones completas.
 */
export function getClientToken(): string | null {
  if (typeof document === 'undefined') return null

  const prefix = `${SESSION_COOKIE}=`
  const entry = document.cookie.split('; ').find((item) => item.startsWith(prefix))
  if (!entry) return null

  const value = decodeURIComponent(entry.slice(prefix.length))
  return value.length > 0 ? value : null
}

export function saveSessionToken(token: string, expiresInSeconds: number): void {
  if (typeof document === 'undefined') return

  const maxAge = Math.max(1, Math.floor(expiresInSeconds))
  const secure = window.location.protocol === 'https:' ? '; Secure' : ''
  document.cookie = `${SESSION_COOKIE}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; SameSite=Lax${secure}`
}

export function clearSessionToken(): void {
  if (typeof document === 'undefined') return
  document.cookie = `${SESSION_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`
}
