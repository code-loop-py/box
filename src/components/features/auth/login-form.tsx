'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ApiError } from '@/api/client'
import { login } from '@/api/auth'
import { saveSessionToken } from '@/lib/client-session'
import { getErrorMessage } from '@/lib/errors'

type ErrorState = {
  code: string
  message: string
  requestId?: string
  retryAfter?: string
} | null

export function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next') ?? '/'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<ErrorState>(null)
  const [pending, setPending] = useState(false)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      const { data } = await login({ email: email.trim(), password })
      saveSessionToken(data.access_token, data.expires_in)
      const requested = next.startsWith('/') && !next.startsWith('//') ? next : '/'
      const coachAllowed = ['/admin/schedule', '/admin/users', '/admin/plans']
      const isCoachAllowed = (path: string) =>
        coachAllowed.some((p) => path === p || path.startsWith(`${p}/`))
      const destination =
        data.user.role === 'COACH'
          ? isCoachAllowed(requested)
            ? requested
            : '/admin/schedule'
          : requested
      router.replace(destination)
      router.refresh()
    } catch (caught) {
      if (caught instanceof ApiError) {
        let message = getErrorMessage(caught.code, caught.message)
        if (
          caught.code === 'RATE_LIMITED' &&
          caught.retryAfter &&
          Number.isFinite(Number(caught.retryAfter))
        ) {
          message = `${message} Reintentá en ${caught.retryAfter} s.`
        }
        setError({
          code: caught.code,
          message,
          requestId: caught.requestId,
          retryAfter: caught.retryAfter,
        })
      } else {
        setError({
          code: 'SERVICE_UNAVAILABLE',
          message: getErrorMessage('SERVICE_UNAVAILABLE'),
        })
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="w-full max-w-sm rounded-2xl border bg-surface p-8 shadow-sm">
      <p className="text-xs font-semibold tracking-[0.3em] text-muted">BOX</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Ingresá a tu cuenta</h1>
      <p className="mt-2 text-sm text-muted">Usá tus credenciales para continuar.</p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium">
          Email
          <input
            type="email"
            name="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
          />
        </label>
        <label className="block text-sm font-medium">
          Contraseña
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
          />
        </label>

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
            <p className="font-medium">{error.message}</p>
            <p className="mt-1 font-mono text-xs opacity-70">
              {error.code}
              {error.requestId ? ` · ${error.requestId}` : ''}
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? 'Ingresando…' : 'Ingresar'}
        </button>
      </form>

      <div className="mt-6 border-t pt-4 text-center">
        <Link
          href="/ayuda?seccion=acceso"
          className="text-xs font-medium text-muted underline underline-offset-4 hover:text-foreground"
        >
          ¿Necesitás ayuda para ingresar?
        </Link>
      </div>
    </div>
  )
}
