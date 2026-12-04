'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ApiError } from '@/api/client'
import { getMyMemberships } from '@/api/memberships'
import { getMe } from '@/api/users'
import { AppChrome, type HeaderMembership } from '@/components/layout/app-chrome'
import { Skeleton } from '@/components/ui/skeleton'
import { clearSessionToken, getClientToken } from '@/lib/client-session'
import { AUTH_CODES, getErrorMessage } from '@/lib/errors'
import { getHeaderMembership } from '@/lib/membership-view'
import type { CurrentUser } from '@/types/api'

type SessionValue = {
  token: string
  user: CurrentUser
  membership: HeaderMembership | null
}

const SessionContext = createContext<SessionValue | null>(null)

export function useSession(): SessionValue {
  const session = useContext(SessionContext)
  if (!session) throw new Error('useSession debe usarse dentro de SessionProvider')
  return session
}

/**
 * Carga en el navegador el usuario y su membresía, y expone el token para que
 * cada vista consulte el backend directamente.
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [session, setSession] = useState<SessionValue | null>(null)
  const [failure, setFailure] = useState<ApiError | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let active = true
    const token = getClientToken()

    if (!token) {
      const next = `${window.location.pathname}${window.location.search}`
      router.replace(`/login?next=${encodeURIComponent(next)}`)
      return () => {
        active = false
      }
    }

    Promise.resolve()
      .then(async () => {
        const user = await getMe(token)
        let membership: HeaderMembership | null = null
        try {
          const { memberships } = await getMyMemberships(token)
          membership = getHeaderMembership(memberships)
        } catch {
          // El chip es decorativo: un fallo de membresías no rompe el shell.
        }
        return { token, user, membership }
      })
      .then((value) => {
        if (active) setSession(value)
      })
      .catch((error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && AUTH_CODES.has(error.code)) {
          clearSessionToken()
          router.replace('/login')
          return
        }
        setFailure(
          error instanceof ApiError
            ? error
            : new ApiError('INTERNAL_ERROR', 'Ocurrió un error inesperado.', 500),
        )
      })

    return () => {
      active = false
    }
  }, [attempt, router])

  if (failure) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div
          role="alert"
          className="mx-auto max-w-xl rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900"
        >
          <p className="font-semibold">No pudimos cargar tu sesión</p>
          <p className="mt-1">{getErrorMessage(failure.code, failure.message)}</p>
          <p className="mt-2 font-mono text-xs opacity-75">{failure.code}</p>
          <button
            type="button"
            onClick={() => {
              setFailure(null)
              setAttempt((value) => value + 1)
            }}
            className="mt-5 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  if (!session) return <ShellFallback />

  return (
    <SessionContext.Provider value={session}>
      <AppChrome user={session.user} membership={session.membership}>
        {children}
      </AppChrome>
    </SessionContext.Provider>
  )
}

function ShellFallback() {
  return (
    <div className="min-h-screen bg-background p-6" role="status" aria-label="Cargando BOX">
      <div className="mx-auto flex max-w-7xl items-center justify-between border-b pb-5">
        <Skeleton className="h-9 w-36 rounded-lg" />
        <Skeleton className="size-10 rounded-full" />
      </div>
      <main className="mx-auto mt-8 max-w-7xl space-y-6">
        <Skeleton className="h-9 w-64 max-w-full rounded-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((key) => (
            <div key={key} className="rounded-xl border bg-surface p-5">
              <Skeleton className="h-8 w-20" />
              <Skeleton className="mt-2 h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <Skeleton className="h-64 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      </main>
    </div>
  )
}
