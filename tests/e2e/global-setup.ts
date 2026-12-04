import { rm, writeFile } from 'node:fs/promises'
import { request } from '@playwright/test'

const FRONT_URL = process.env.BOX_BASE_URL ?? 'http://localhost:3001'
const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api/v1'
const PASSWORD = process.env.BOX_E2E_ADMIN_PASSWORD ?? 'TestPassw0rd!'

type SessionFile = {
  file: string
  email: string
  /** Usuarios que `classes.spec.ts` crea en su `beforeAll` si todavía no existen. */
  optional?: boolean
}

/** Una sola autenticación real por usuario; el resto de los specs reutiliza la cookie. */
const SESSIONS: SessionFile[] = [
  { file: 'storage.json', email: process.env.BOX_E2E_ADMIN_EMAIL ?? 'admin@box-core.test' },
  { file: 'athlete-storage.json', email: 'atleta@box-core.test' },
  { file: 'coach-storage.json', email: 'coach@box-core.test' },
  { file: 'filler-storage.json', email: 'e2e-f6-filler@box-core.test', optional: true },
  {
    file: 'no-membership-storage.json',
    email: 'e2e-f6-no-membership@box-core.test',
    optional: true,
  },
]

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function login(
  context: Awaited<ReturnType<typeof request.newContext>>,
  email: string,
): Promise<{ token: string; expiresIn: number } | null> {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    const response = await context.post(`${API_URL}/auth/login`, {
      data: { email, password: PASSWORD },
    })
    if (response.ok()) {
      const body = (await response.json()) as {
        data?: { access_token?: string; expires_in?: number }
      }
      const token = body.data?.access_token
      if (!token) throw new Error(`Login de ${email} sin access_token`)
      return { token, expiresIn: body.data?.expires_in ?? 3600 }
    }

    const retryAfter = Number(response.headers()['retry-after'] ?? 5)
    if (response.status() === 429 && attempt < 3) {
      await delay(Math.min(Math.max(retryAfter, 1), 30) * 1000)
      continue
    }
    if (response.status() === 401) return null
    throw new Error(`No se pudo autenticar ${email} para E2E: ${response.status()}`)
  }
  throw new Error(`No se pudo autenticar ${email} para E2E`)
}

export default async function globalSetup() {
  const frontend = new URL(FRONT_URL)

  for (const { file, email, optional } of SESSIONS) {
    const context = await request.newContext()
    try {
      const session = await login(context, email)
      if (!session) {
        if (optional) {
          await rm(`tests/e2e/${file}`, { force: true })
          continue
        }
        throw new Error(`No se pudo autenticar ${email} para E2E: 401`)
      }
      const { token, expiresIn } = session
      // El navegador llama al backend directamente, así que la cookie debe ser
      // legible por JavaScript (`httpOnly: false`). `proxy.ts` la sigue usando
      // para proteger las navegaciones completas.
      await writeFile(
        `tests/e2e/${file}`,
        JSON.stringify({
          cookies: [
            {
              name: 'box_session',
              value: token,
              domain: frontend.hostname,
              path: '/',
              expires: Math.floor(Date.now() / 1000) + expiresIn,
              httpOnly: false,
              secure: false,
              sameSite: 'Lax',
            },
          ],
          origins: [],
        }),
      )
    } finally {
      await context.dispose()
    }
  }
}
