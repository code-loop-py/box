'use client'

import { useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { ApiError } from '@/api/client'
import { listAllPlans } from '@/api/admin-plans'
import { getUserById, listUsers } from '@/api/admin-users'
import { listAllMemberships, type ListMembershipsParams } from '@/api/admin-memberships'
import { AdminMembershipMetrics } from '@/components/features/admin/admin-membership-metrics'
import { AdminMembershipsSkeleton } from '@/components/features/admin/admin-memberships-skeleton'
import { AdminMembershipTable } from '@/components/features/admin/admin-membership-table'
import { RegisterPaymentTrigger } from '@/components/features/admin/register-payment-trigger'
import { FilterAsyncSelect, FilterSelect, Filters } from '@/components/ui/filters'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState, ErrorPanel } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import { getMembershipMetrics } from '@/lib/admin-view'
import { getClientToken } from '@/lib/client-session'
import { getErrorMessage } from '@/lib/errors'
import type { Membership, MembershipStatus, Meta, Plan } from '@/types/api'

type MembershipSort = NonNullable<ListMembershipsParams['sort']>
type MembershipOrder = NonNullable<ListMembershipsParams['order']>

type MembershipsData = {
  allMemberships: Membership[]
  memberships: Membership[]
  meta: Meta
  users: Awaited<ReturnType<typeof listUsers>>
  plans: Plan[]
  userNames: Record<string, string>
}

type LoadResult = { ok: true; data: MembershipsData } | { ok: false; error: ApiError }

const PAGE_SIZE = 20

function normalizeStatus(value: string | null): MembershipStatus | undefined {
  return value === 'ACTIVE' || value === 'EXPIRED' || value === 'FROZEN' || value === 'CANCELLED'
    ? value
    : undefined
}

function normalizeSort(value: string | null): MembershipSort {
  return value === 'end_date' || value === 'amount_paid' ? value : 'created_at'
}

function normalizeOrder(value: string | null): MembershipOrder {
  return value === 'asc' ? 'asc' : 'desc'
}

/** Resuelve nombres de atletas fuera de la primera página de usuarios. */
async function resolveUserNames(
  token: string,
  users: Array<{ user_id: string; full_name: string }>,
  memberships: Array<{ user_id: string }>,
): Promise<Record<string, string>> {
  const names = new Map(users.map((user) => [user.user_id, user.full_name]))
  const missing = Array.from(new Set(memberships.map((membership) => membership.user_id))).filter(
    (userId) => !names.has(userId),
  )

  if (missing.length > 0) {
    const resolved = await Promise.allSettled(missing.map((userId) => getUserById(token, userId)))
    resolved.forEach((result, index) => {
      const userId = missing[index]
      if (result.status === 'fulfilled' && userId) {
        names.set(userId, result.value.full_name)
      }
    })
  }

  return Object.fromEntries(names)
}

async function loadMemberships(
  token: string,
  page: number,
  params: Omit<ListMembershipsParams, 'page' | 'limit'>,
): Promise<LoadResult> {
  try {
    const [all, users, plans] = await Promise.all([
      listAllMemberships(token, params),
      listUsers(token, { limit: 100 }),
      listAllPlans(token, true),
    ])
    const total = all.meta?.total ?? all.memberships.length
    const start = (page - 1) * PAGE_SIZE
    const memberships = all.memberships.slice(start, start + PAGE_SIZE)
    const userNames = await resolveUserNames(token, users.users, memberships)
    return {
      ok: true,
      data: {
        allMemberships: all.memberships,
        memberships,
        meta: {
          page,
          limit: PAGE_SIZE,
          total,
          total_pages: Math.ceil(total / PAGE_SIZE),
        },
        users,
        plans,
        userNames,
      },
    }
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error }
    throw error
  }
}

export function AdminMembershipsView() {
  const searchParams = useSearchParams()
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const user_id = searchParams.get('user_id') || undefined
  const status = normalizeStatus(searchParams.get('status'))
  const sort = normalizeSort(searchParams.get('sort'))
  const order = normalizeOrder(searchParams.get('order'))

  const filters: Omit<ListMembershipsParams, 'page' | 'limit'> = {
    user_id,
    status,
    sort,
    order,
  }
  const query: Record<string, string | undefined> = {
    user_id,
    status,
    sort,
    order,
  }

  const state = useApiData((token) => loadMemberships(token, page, filters), [
    page,
    user_id,
    status,
    sort,
    order,
  ])

  const loadUserOptions = useCallback(async (query: string) => {
    const token = getClientToken()
    if (!token) return []
    const result = await listUsers(token, {
      q: query || undefined,
      limit: 20,
      is_active: true,
    })
    return result.users.map((user) => ({
      value: user.user_id,
      label: user.full_name,
      description: user.email,
    }))
  }, [])

  if (state.status === 'loading') {
    return <AdminMembershipsSkeleton />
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

  const { allMemberships, memberships, meta, plans, userNames } = state.data.data
  const metrics = getMembershipMetrics(allMemberships, meta.total)
  const selectedUserLabel = user_id ? userNames[user_id] : undefined

  return (
    <div>
      <PageHeader
        eyebrow="BOX · Membresías"
        title="Membresías y pagos mensuales"
        subtitle="Vigencias claras. Cuentas al día."
        actions={<RegisterPaymentTrigger plans={plans} />}
      />

      <AdminMembershipMetrics {...metrics} />

      <Filters className="flex-nowrap overflow-x-auto pb-2">
        <FilterAsyncSelect
          name="user_id"
          label="Atleta"
          value={user_id}
          selectedLabel={selectedUserLabel}
          loadOptions={loadUserOptions}
          placeholder="Todos los atletas"
          searchPlaceholder="Buscar atleta por nombre o email..."
          emptyMessage="No se encontraron atletas."
          className="w-56"
        />
        <FilterSelect
          name="status"
          label="Filtrar por estado"
          value={status}
          placeholder="Todos los estados"
          allLabel="Todos los estados"
          options={[
            { value: 'ACTIVE', label: 'Activa' },
            { value: 'FROZEN', label: 'Congelada' },
            { value: 'EXPIRED', label: 'Vencida' },
            { value: 'CANCELLED', label: 'Cancelada' },
          ]}
          className="w-44"
        />
      </Filters>

      <div className="mt-6">
        {memberships.length === 0 ? (
          <EmptyState
            title="No hay membresías para este filtro"
            description="Registrá un pago o cambiá los filtros de vigencia."
          />
        ) : (
          <AdminMembershipTable
            memberships={memberships}
            meta={meta}
            query={query}
            userNames={userNames}
          />
        )}
      </div>
    </div>
  )
}
