import { Suspense } from 'react'
import type { Metadata } from 'next'
import { io } from 'next/cache'
import { redirect } from 'next/navigation'
import { ApiError } from '@/api/client'
import { getUserById, listUsers } from '@/api/admin-users'
import { listAllMemberships, type ListMembershipsParams } from '@/api/admin-memberships'
import { AdminMembershipMetrics } from '@/components/features/admin/admin-membership-metrics'
import { AdminMembershipTable } from '@/components/features/admin/admin-membership-table'
import { RegisterPaymentTrigger } from '@/components/features/admin/register-payment-trigger'
import { PageHeader } from '@/components/ui/page-header'
import { FilterSelect } from '@/components/ui/select-field'
import { EmptyState, ErrorPanel } from '@/components/ui/state-panels'
import { getMembershipMetrics } from '@/lib/admin-view'
import { getErrorMessage } from '@/lib/errors'
import { getToken } from '@/lib/session'
import type { Membership, MembershipStatus, Meta } from '@/types/api'

export const metadata: Metadata = {
  title: 'Membresías y pagos · BOX',
}

type Search = {
  page?: string | string[]
  user_id?: string | string[]
  status?: string | string[]
  from?: string | string[]
  to?: string | string[]
  sort?: string | string[]
  order?: string | string[]
}

type MembershipSort = NonNullable<ListMembershipsParams['sort']>
type MembershipOrder = NonNullable<ListMembershipsParams['order']>

type MembershipsData = {
  allMemberships: Membership[]
  memberships: Membership[]
  meta: Meta
  users: Awaited<ReturnType<typeof listUsers>>
  userNames: Record<string, string>
}

type LoadResult = { ok: true; data: MembershipsData } | { ok: false; error: ApiError }

const PAGE_SIZE = 20

const single = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value)

function normalizeStatus(value?: string): MembershipStatus | undefined {
  return value === 'ACTIVE' || value === 'EXPIRED' || value === 'FROZEN' || value === 'CANCELLED'
    ? value
    : undefined
}

function normalizeSort(value?: string): MembershipSort {
  return value === 'end_date' || value === 'amount_paid' ? value : 'created_at'
}

function normalizeOrder(value?: string): MembershipOrder {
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
    const resolved = await Promise.allSettled(
      missing.map((userId) => getUserById(token, userId)),
    )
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
    const [all, users] = await Promise.all([
      listAllMemberships(token, params),
      listUsers(token, { limit: 100 }),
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
        userNames,
      },
    }
  } catch (error) {
    if (error instanceof ApiError) return { ok: false, error }
    throw error
  }
}

export default function AdminMembershipsPage({
  searchParams,
}: PageProps<'/admin/memberships'>) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" />}>
      <MembershipsSection searchParams={searchParams} />
    </Suspense>
  )
}

async function MembershipsSection({ searchParams }: { searchParams: Promise<Search> }) {
  await io()
  const params = await searchParams
  const page = Math.max(1, Number(single(params.page) ?? '1') || 1)
  const filters: Omit<ListMembershipsParams, 'page' | 'limit'> = {
    user_id: single(params.user_id) || undefined,
    status: normalizeStatus(single(params.status)),
    from: single(params.from) || undefined,
    to: single(params.to) || undefined,
    sort: normalizeSort(single(params.sort)),
    order: normalizeOrder(single(params.order)),
  }
  const query: Record<string, string | undefined> = {
    user_id: filters.user_id,
    status: filters.status,
    from: filters.from,
    to: filters.to,
    sort: filters.sort,
    order: filters.order,
  }

  const token = await getToken()
  if (!token) redirect('/login')

  const result = await loadMemberships(token, page, filters)
  if (!result.ok) {
    return (
      <ErrorPanel
        code={result.error.code}
        message={getErrorMessage(result.error.code, result.error.message)}
        requestId={result.error.requestId}
      />
    )
  }

  const { allMemberships, memberships, meta, users, userNames } = result.data
  const metrics = getMembershipMetrics(allMemberships, meta.total)
  const userFilterOptions = [
    ...(filters.user_id && !users.users.some((user) => user.user_id === filters.user_id)
      ? [
          {
            value: filters.user_id,
            label: userNames[filters.user_id] ?? `${filters.user_id.slice(0, 8)}…`,
          },
        ]
      : []),
    ...users.users.map((user) => ({ value: user.user_id, label: user.full_name })),
  ]

  return (
    <div>
      <PageHeader
        eyebrow="BOX · Membresías"
        title="Membresías y pagos mensuales"
        subtitle="Vigencias claras. Cuentas al día."
        actions={
          <RegisterPaymentTrigger
            users={users.users.map((user) => ({
              user_id: user.user_id,
              full_name: user.full_name,
              email: user.email,
            }))}
          />
        }
      />

      <AdminMembershipMetrics {...metrics} />

      <form className="mt-6 flex flex-wrap gap-3" method="get">
        <FilterSelect
          name="user_id"
          label="Atleta"
          value={filters.user_id}
          placeholder="Todos los atletas"
          allLabel="Todos los atletas"
          options={userFilterOptions}
          className="w-56"
        />
        <FilterSelect
          name="status"
          label="Filtrar por estado"
          value={filters.status}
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
        <input
          type="date"
          name="from"
          defaultValue={filters.from}
          aria-label="Desde"
          className="rounded-lg border bg-white px-3 py-2.5 text-sm"
        />
        <input
          type="date"
          name="to"
          defaultValue={filters.to}
          aria-label="Hasta"
          className="rounded-lg border bg-white px-3 py-2.5 text-sm"
        />
        <FilterSelect
          name="sort"
          label="Ordenar por"
          value={filters.sort}
          placeholder="Fecha de alta"
          options={[
            { value: 'created_at', label: 'Fecha de alta' },
            { value: 'end_date', label: 'Vencimiento' },
            { value: 'amount_paid', label: 'Importe' },
          ]}
          className="w-44"
        />
        <FilterSelect
          name="order"
          label="Dirección del orden"
          value={filters.order}
          placeholder="Descendente"
          options={[
            { value: 'desc', label: 'Descendente' },
            { value: 'asc', label: 'Ascendente' },
          ]}
          className="w-40"
        />
        <button type="submit" className="rounded-lg border px-4 py-2.5 text-sm">
          Filtrar
        </button>
      </form>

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
