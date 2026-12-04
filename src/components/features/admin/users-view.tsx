'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ApiError } from '@/api/client'
import { listUsers } from '@/api/admin-users'
import { CreateUserTrigger } from '@/components/features/admin/create-user-trigger'
import { AdminUsersSkeleton } from '@/components/features/admin/admin-users-skeleton'
import { UserMetrics } from '@/components/features/admin/user-metrics'
import { UserTable } from '@/components/features/admin/user-table'
import { useSession } from '@/components/providers/session-provider'
import { FilterSearch, FilterSelect, Filters } from '@/components/ui/filters'
import { PageHeader } from '@/components/ui/page-header'
import { ErrorPanel, EmptyState } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import { getUserMetrics } from '@/lib/admin-view'
import { getErrorMessage } from '@/lib/errors'
import type { Role } from '@/types/api'

type UsersData = {
  all: Awaited<ReturnType<typeof listUsers>>
  athletes: Awaited<ReturnType<typeof listUsers>>
  coaches: Awaited<ReturnType<typeof listUsers>>
  admins: Awaited<ReturnType<typeof listUsers>>
  list: Awaited<ReturnType<typeof listUsers>>
}

type LoadResult = { ok: true; data: UsersData } | { ok: false; error: ApiError }

function normalizeRole(value?: string | null): Role | undefined {
  return value === 'ATHLETE' || value === 'COACH' || value === 'ADMIN' ? value : undefined
}

async function loadUsers(
  token: string,
  page: number,
  q?: string,
  role?: Role,
): Promise<LoadResult> {
  try {
    // La baja es lógica: el listado y las métricas sólo cuentan usuarios activos.
    const [all, athletes, coaches, admins, list] = await Promise.all([
      listUsers(token, { limit: 1, is_active: true }),
      listUsers(token, { limit: 1, role: 'ATHLETE', is_active: true }),
      listUsers(token, { limit: 1, role: 'COACH', is_active: true }),
      listUsers(token, { limit: 1, role: 'ADMIN', is_active: true }),
      listUsers(token, { page, limit: 20, q, role, is_active: true }),
    ])
    return { ok: true, data: { all, athletes, coaches, admins, list } }
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error }
    throw error
  }
}

export function UsersView() {
  const searchParams = useSearchParams()
  const { user: currentUser } = useSession()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const q = searchParams.get('q') ?? undefined
  const role = normalizeRole(searchParams.get('role'))
  const query = { q, role }

  const state = useApiData((token) => loadUsers(token, page, q, role), [page, q, role])

  if (state.status === 'loading') {
    return <AdminUsersSkeleton />
  }

  if (state.status === 'error') {
    return (
      <ErrorPanel
        code={state.error.code}
        message={getErrorMessage(state.error.code, state.error.message)}
        requestId={state.error.requestId}
      />
    )
  }

  if (!state.data.ok) {
    return (
      <ErrorPanel
        code={state.data.error.code}
        message={getErrorMessage(state.data.error.code, state.data.error.message)}
        requestId={state.data.error.requestId}
      />
    )
  }

  const { all, athletes, coaches, admins, list } = state.data.data
  const metrics = getUserMetrics(all, athletes, coaches, admins)

  return (
    <div>
      <PageHeader
        eyebrow="BOX · Usuarios"
        title="Gestión de usuarios"
        subtitle="El motor del box. Gestioná atletas, entrenadores y administradores desde un mismo lugar."
        actions={<CreateUserTrigger />}
      />

      <UserMetrics {...metrics} />

      {/* TODO: confirmar si «Ver vencidas» refiere a membresías vencidas por atleta. */}
      <div className="mt-3 flex justify-end">
        <Link
          href="/admin/memberships?status=EXPIRED"
          className="text-sm text-brand underline underline-offset-4"
        >
          Ver vencidas
        </Link>
      </div>

      <Filters>
        <FilterSearch
          name="q"
          label="Buscar por nombre o email"
          defaultValue={q ?? ''}
          placeholder="Buscar por nombre o email"
        />
        <FilterSelect
          name="role"
          label="Filtrar por rol"
          value={role}
          placeholder="Todos los roles"
          allLabel="Todos los roles"
          options={[
            { value: 'ATHLETE', label: 'Atleta' },
            { value: 'COACH', label: 'Entrenador' },
            { value: 'ADMIN', label: 'Administrador' },
          ]}
          className="w-44"
        />
      </Filters>

      <div className="mt-6">
        {list.users.length === 0 ? (
          <EmptyState
            title="No hay usuarios para este filtro"
            description="Probá con otro término de búsqueda o dalo de alta con «+ Nuevo»."
          />
        ) : (
          <UserTable
            users={list.users}
            meta={list.meta}
            query={query}
            currentUserId={currentUser.user_id}
          />
        )}
      </div>
    </div>
  )
}
