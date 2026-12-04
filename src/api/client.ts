import type {
  ApiErrorDetail,
  ErrorEnvelope,
  Meta,
  SuccessEnvelope,
} from '@/types/api'

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1'

/**
 * Log detallado de las llamadas al backend en la terminal de `next dev`.
 * Se activa con `API_DEBUG=true` y está pensado solo para desarrollo local:
 * imprime cabeceras y cuerpo, incluido el token de autorización.
 */
const DEBUG_ENABLED = process.env.API_DEBUG === 'true' || process.env.API_DEBUG === '1'
const DEBUG_BODY_LIMIT = 4000

export class ApiError extends Error {
  readonly code: string
  readonly status: number
  readonly details: ApiErrorDetail[]
  readonly requestId?: string
  readonly retryAfter?: string

  constructor(
    code: string,
    message: string,
    status: number,
    details: ApiErrorDetail[] = [],
    requestId?: string,
    retryAfter?: string,
  ) {
    super(message)
    this.name = 'ApiError'
    this.code = code
    this.status = status
    this.details = details
    this.requestId = requestId
    this.retryAfter = retryAfter
  }
}

type QueryValue = string | number | boolean | null | undefined

export interface ApiRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
  query?: Record<string, QueryValue>
  token?: string | null
  headers?: Record<string, string>
  idempotencyKey?: string
}

export interface ApiResult<T> {
  data: T
  meta?: Meta
  message?: string
  status?: string
}

function buildUrl(path: string, query?: Record<string, QueryValue>): string {
  const url = new URL(`${API_URL.replace(/\/$/, '')}${path}`)
  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value))
      }
    })
  }
  return url.toString()
}

function debugHeaders(headers: Headers | Record<string, string>): string {
  const entries = headers instanceof Headers ? Array.from(headers.entries()) : Object.entries(headers)
  return entries.map(([name, value]) => `    ${name}: ${value}`).join('\n')
}

function truncate(value: string): string {
  return value.length > DEBUG_BODY_LIMIT
    ? `${value.slice(0, DEBUG_BODY_LIMIT)}… (${value.length} caracteres)`
    : value
}

function logRequest(method: string, url: string, headers: Record<string, string>, body?: string) {
  console.log(`[api] ➜ ${method} ${url}`)
  console.log(`[api]   request headers\n${debugHeaders(headers)}`)
  if (body !== undefined) console.log(`[api]   request body\n${truncate(body)}`)
}

function logResponse(response: Response, startedAt: number) {
  const elapsed = Math.round(performance.now() - startedAt)
  console.log(`[api] ⬅ ${response.status} ${response.statusText} (${elapsed}ms)`)
  console.log(`[api]   response headers\n${debugHeaders(response.headers)}`)
}

function logResponseBody(payload: unknown) {
  console.log(`[api]   response body\n${truncate(JSON.stringify(payload))}`)
}

export async function apiRequest<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    Accept: 'application/json',
    ...options.headers,
  }

  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  if (options.token) headers.Authorization = `Bearer ${options.token}`
  if (options.idempotencyKey) headers['Idempotency-Key'] = options.idempotencyKey

  const url = buildUrl(path, options.query)
  const method = options.method ?? 'GET'
  const body = options.body === undefined ? undefined : JSON.stringify(options.body)
  const startedAt = DEBUG_ENABLED ? performance.now() : 0

  if (DEBUG_ENABLED) logRequest(method, url, headers, body)

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      body,
      cache: 'no-store',
    })
  } catch (error) {
    if (DEBUG_ENABLED) {
      console.log(`[api] ✖ ${method} ${url} sin respuesta`, error)
    }
    throw new ApiError('SERVICE_UNAVAILABLE', 'No se pudo conectar con la API.', 503)
  }

  if (DEBUG_ENABLED) logResponse(response, startedAt)

  let payload: SuccessEnvelope<T> | ErrorEnvelope
  try {
    payload = (await response.json()) as SuccessEnvelope<T> | ErrorEnvelope
  } catch {
    throw new ApiError(
      'INTERNAL_ERROR',
      'La API devolvió una respuesta inválida.',
      response.status,
    )
  }

  if (DEBUG_ENABLED) logResponseBody(payload)

  if (!response.ok || payload.success === false) {
    const error = payload as ErrorEnvelope
    throw new ApiError(
      error.error?.code ?? 'INTERNAL_ERROR',
      error.error?.message ?? 'Ocurrió un error inesperado.',
      response.status,
      error.error?.details ?? [],
      error.request_id,
      response.headers.get('retry-after') ?? undefined,
    )
  }

  const success = payload as SuccessEnvelope<T>
  return {
    data: success.data,
    meta: success.meta,
    message: success.message,
    status: success.status,
  }
}
