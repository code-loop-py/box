'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ApiError } from '@/api/client'
import { clearSessionToken, getClientToken } from '@/lib/client-session'
import { AUTH_CODES } from '@/lib/errors'
import { subscribeDataChange } from '@/lib/refresh-bus'

export type ApiDataState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: ApiError }

export type ApiDataResult<T> = ApiDataState<T> & { reload: () => void }

/**
 * Ejecuta una lectura contra el backend desde el navegador. Reintenta cuando
 * una mutación avisa por `notifyDataChange()`, expone `reload()` para los
 * botones de reintento y limpia la sesión si el token dejó de ser válido.
 */
export function useApiData<T>(
  load: (token: string) => Promise<T>,
  deps: readonly unknown[] = [],
): ApiDataResult<T> {
  const router = useRouter()
  const [state, setState] = useState<ApiDataState<T>>({ status: 'loading' })
  const [version, setVersion] = useState(0)
  const loadRef = useRef(load)
  const depsKey = JSON.stringify(deps)
  const reload = useCallback(() => setVersion((value) => value + 1), [])

  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => subscribeDataChange(() => setVersion((value) => value + 1)), [])

  useEffect(() => {
    let active = true
    const token = getClientToken()

    if (!token) {
      router.replace('/login')
      return () => {
        active = false
      }
    }

    loadRef.current(token).then(
      (data) => {
        if (active) setState({ status: 'success', data })
      },
      (error: unknown) => {
        if (!active) return
        if (error instanceof ApiError && AUTH_CODES.has(error.code)) {
          clearSessionToken()
          router.replace('/login')
          return
        }
        setState({
          status: 'error',
          error:
            error instanceof ApiError
              ? error
              : new ApiError('INTERNAL_ERROR', 'Ocurrió un error inesperado.', 500),
        })
      },
    )

    return () => {
      active = false
    }
  }, [depsKey, router, version])

  return { ...state, reload }
}
