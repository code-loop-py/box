'use client'

import { useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { ApiError } from '@/api/client'
import { listAllPlans } from '@/api/admin-plans'
import { listAllPlanRequests } from '@/api/admin-plan-requests'
import { listUsers, resolveUserNames } from '@/api/admin-users'
import { listAllMemberships, type ListMembershipsParams } from '@/api/admin-memberships'
import { AdminMembershipMetrics } from '@/components/features/admin/admin-membership-metrics'
import { AdminMembershipsSkeleton } from '@/components/features/admin/admin-memberships-skeleton'
import { AdminMembershipTable } from '@/components/features/admin/admin-membership-table'
import { RegisterPaymentTrigger } from '@/components/features/admin/register-payment-trigger'
import { FilterAsyncSelect, FilterSelect, Filters } from '@/components/ui/filters'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState, ErrorPanel } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import {
  combineAdminMembershipEntries,
  getMembershipMetrics,
  type AdminMembershipTableEntry,
} from '@/lib/admin-view'
import { getClientToken } from '@/lib/client-session'
import { getErrorMessage } from '@/lib/errors'
import type { Membership, MembershipStatus, Meta, Plan } from '@/types/api'

type MembershipSort = NonNullable<ListMembershipsParams['sort']>
type MembershipOrder = NonNullable<ListMembershipsParams['order']>
type AdminMembershipStatus = MembershipStatus | 'PENDING'

type MembershipsData = {
  allMemberships: Membership[]
  membershipTotal: number
  entries: AdminMembershipTableEntry[]
  meta: Meta
  users: Awaited<ReturnType<typeof listUsers>>
  plans: Plan[]
  userNames: Record<string, string>
  planRequestsError: ApiError | null
}

type LoadResult = { ok: true; data: MembershipsData } | { ok: false; error: ApiError }
type PlanRequestsLoadResult = Awaited<ReturnType<typeof listAllPlanRequests>> & {
  error: ApiError | null
}

const PAGE_SIZE = 20

function normalizeStatus(value: string | null): AdminMembershipStatus | undefined {
  return value === 'PENDING' ||
    value === 'ACTIVE' ||
    value === 'EXPIRED' ||
    value === 'FROZEN' ||
    value === 'CANCELLED'
    ? value
    : undefined
}

function normalizeSort(value: string | null): MembershipSort {
  return value === 'end_date' || value === 'amount_paid' ? value : 'created_at'
}

function normalizeOrder(value: string | null): MembershipOrder {
  return value === 'asc' ? 'asc' : 'desc'
}

async function loadPlanRequests(
  token: string,
  status: AdminMembershipStatus | undefined,
): Promise<PlanRequestsLoadResult> {
  if (status && status !== 'PENDING') {
    return { requests: [], meta: undefined, error: null }
  }

  try {
    const result = await listAllPlanRequests(token)
    return { ...result, error: null }
  } catch (error) {
    if (error instanceof ApiError) return { requests: [], meta: undefined, error }
    throw error
  }
}

async function loadMemberships(
  token: string,
  page: number,
  params: Omit<ListMembershipsParams, 'page' | 'limit'>,
  status: AdminMembershipStatus | undefined,
): Promise<LoadResult> {
  try {
    const [all, users, plans, planRequests] = await Promise.all([
      listAllMemberships(token, params),
      listUsers(token, { limit: 100 }),
      listAllPlans(token, true),
      loadPlanRequests(token, status),
    ])
    const allMemberships = status === 'PENDING' ? [] : all.memberships
    const membershipTotal =
      status === 'PENDING' ? 0 : (all.meta?.total ?? all.memberships.length)
    const entries = combineAdminMembershipEntries(allMemberships, planRequests.requests, {
      status,
      userId: params.user_id,
      sort: params.sort ?? 'created_at',
      order: params.order ?? 'desc',
    })
    const total = entries.length
    const totalPages = Math.ceil(total / PAGE_SIZE)
    const currentPage = Math.min(page, Math.max(totalPages, 1))
    const start = (currentPage - 1) * PAGE_SIZE
    const visibleEntries = entries.slice(start, start + PAGE_SIZE)
    const userNames = await resolveUserNames(
      token,
      users.users,
      visibleEntries.map((entry) =>
        entry.kind === 'membership' ? entry.membership.user_id : entry.request.user_id,
      ),
    )
    return {
      ok: true,
      data: {
        allMemberships,
        membershipTotal,
        entries: visibleEntries,
        meta: {
          page: currentPage,
          limit: PAGE_SIZE,
          total,
          total_pages: totalPages,
        },
        users,
        plans,
        userNames,
        planRequestsError: planRequests.error,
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
    status: status === 'PENDING' ? undefined : status,
    sort,
    order,
  }
  const query: Record<string, string | undefined> = {
    user_id,
    status,
    sort,
    order,
  }

  const state = useApiData((token) => loadMemberships(token, page, filters, status), [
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

  const {
    allMemberships,
    membershipTotal,
    entries,
    meta,
    plans,
    userNames,
    planRequestsError,
  } = state.data.data
  const metrics = getMembershipMetrics(allMemberships, membershipTotal)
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
          label="Solicitante"
          value={user_id}
          selectedLabel={selectedUserLabel}
          loadOptions={loadUserOptions}
          placeholder="Todos los solicitantes"
          searchPlaceholder="Buscar por nombre o email..."
          emptyMessage="No se encontraron solicitantes."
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
            { value: 'PENDING', label: 'Pendiente' },
          ]}
          className="w-44"
        />
      </Filters>

      {planRequestsError && (
        <div className="mt-6 space-y-3">
          <ErrorPanel
            code={planRequestsError.code}
            message={getErrorMessage(planRequestsError.code, planRequestsError.message)}
            requestId={planRequestsError.requestId}
          />
          <button
            type="button"
            onClick={state.reload}
            className="rounded-lg border bg-surface px-4 py-2 text-sm font-medium"
          >
            Reintentar solicitudes
          </button>
        </div>
      )}

      <div className="mt-6">
        {entries.length === 0 && planRequestsError ? null : entries.length === 0 ? (
          <EmptyState
            title={
              status === 'PENDING'
                ? 'No hay solicitudes pendientes'
                : 'No hay membresías ni solicitudes para este filtro'
            }
            description="Registrá un pago, esperá nuevas solicitudes o cambiá los filtros."
          />
        ) : (
          <AdminMembershipTable
            entries={entries}
            meta={meta}
            query={query}
            userNames={userNames}
          />
        )}
      </div>
    </div>
  )
}
