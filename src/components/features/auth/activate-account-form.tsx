'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { acceptInvitation, getInvitation } from '@/api/auth'
import { ApiError } from '@/api/client'
import { saveSessionToken } from '@/lib/client-session'
import { getErrorMessage } from '@/lib/errors'
import type { InvitationInfo } from '@/types/api'

type ErrorState = {
  code: string
  message: string
  requestId?: string
} | null

function toErrorState(caught: unknown): ErrorState {
  if (caught instanceof ApiError) {
    return {
      code: caught.code,
      message: getErrorMessage(caught.code, caught.message),
      requestId: caught.requestId,
    }
  }
  return {
    code: 'SERVICE_UNAVAILABLE',
    message: getErrorMessage('SERVICE_UNAVAILABLE'),
  }
}

const INPUT_CLASS =
  'mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400'

export function ActivateAccountForm({ token }: { token: string }) {
  const router = useRouter()
  const [info, setInfo] = useState<InvitationInfo | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<ErrorState>(null)
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<ErrorState>(null)
  const [pending, setPending] = useState(false)

  useEffect(() => {
    let active = true

    async function load() {
      try {
        const { data } = await getInvitation(token)
        if (active) {
          setInfo(data)
          setLoadError(null)
        }
      } catch (caught) {
        if (active) setLoadError(toErrorState(caught))
      } finally {
        if (active) setLoading(false)
      }
    }

    void load()
    return () => {
      active = false
    }
  }, [token])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    if (password !== confirm) {
      setError({
        code: 'VALIDATION_ERROR',
        message: 'Las contraseñas no coinciden.',
      })
      return
    }

    setPending(true)
    try {
      const { data } = await acceptInvitation(token, password)
      saveSessionToken(data.access_token, data.expires_in)
      router.replace('/')
      router.refresh()
    } catch (caught) {
      setError(toErrorState(caught))
    } finally {
      setPending(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full max-w-sm rounded-2xl border bg-surface p-8 shadow-sm">
        <p className="text-sm text-muted">Validando el link…</p>
      </div>
    )
  }

  if (loadError || !info) {
    return (
      <div className="w-full max-w-sm rounded-2xl border bg-surface p-8 shadow-sm">
        <p className="text-xs font-semibold tracking-[0.3em] text-muted">BOX</p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight">Link no disponible</h1>
        <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <p>{loadError?.message ?? getErrorMessage('AUTH_INVITATION_INVALID')}</p>
          <p className="mt-1 font-mono text-xs opacity-70">
            {loadError?.code ?? 'AUTH_INVITATION_INVALID'}
            {loadError?.requestId ? ` · ${loadError.requestId}` : ''}
          </p>
        </div>
        <p className="mt-4 text-sm text-muted">
          Pedile al administrador del box que te envíe una invitación nueva.
        </p>
        <Link
          href="/login"
          className="mt-6 inline-block w-full rounded-lg bg-brand px-4 py-3 text-center text-sm font-medium text-white"
        >
          Ir a ingresar
        </Link>
        <div className="mt-4 text-center">
          <Link
            href="/ayuda?seccion=faq"
            className="text-xs font-medium text-muted underline underline-offset-4 hover:text-foreground"
          >
            Ver guía de activación y preguntas frecuentes
          </Link>
        </div>
      </div>
    )
  }

  const expiry = new Intl.DateTimeFormat('es-PY', {
    dateStyle: 'long',
    timeZone: 'America/Asuncion',
  }).format(new Date(info.expires_at))

  return (
    <div className="w-full max-w-sm rounded-2xl border bg-surface p-8 shadow-sm">
      <p className="text-xs font-semibold tracking-[0.3em] text-muted">BOX</p>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight">Creá tu contraseña</h1>
      <p className="mt-2 text-sm text-muted">
        Hola, {info.full_name}. Definí la contraseña con la que vas a entrar al portal del
        atleta. Este link vence el {expiry}.
      </p>

      <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
        <label className="block text-sm font-medium">
          Contraseña
          <input
            type="password"
            name="password"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={72}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <label className="block text-sm font-medium">
          Repetí la contraseña
          <input
            type="password"
            name="confirm_password"
            autoComplete="new-password"
            required
            minLength={10}
            maxLength={72}
            value={confirm}
            onChange={(event) => setConfirm(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>
        <p className="text-xs text-muted">
          Mínimo 10 caracteres, con al menos una letra y un número.
        </p>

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
          {pending ? 'Guardando…' : 'Crear contraseña e ingresar'}
        </button>
      </form>

      <div className="mt-6 border-t pt-4 text-center">
        <Link
          href="/ayuda?seccion=faq"
          className="text-xs font-medium text-muted underline underline-offset-4 hover:text-foreground"
        >
          Ver guía de activación y preguntas frecuentes
        </Link>
      </div>
    </div>
  )
}
