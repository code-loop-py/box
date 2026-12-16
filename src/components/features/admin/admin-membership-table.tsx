import Link from 'next/link'
import { ConfirmPlanRequestPayment } from '@/components/features/admin/confirm-plan-request-payment'
import { MembershipStatusSelect } from '@/components/features/admin/membership-status-select'
import { toMembershipView, type AdminMembershipTableEntry } from '@/lib/admin-view'
import { formatCreatedAt } from '@/lib/datetime'
import { formatCurrency } from '@/lib/membership-display'
import type { Meta } from '@/types/api'

function buildHref(page: number, query: Record<string, string | undefined>) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  params.set('page', String(page))
  return `/admin/memberships?${params.toString()}`
}

export function AdminMembershipTable({
  entries,
  meta,
  query,
  userNames,
}: {
  entries: AdminMembershipTableEntry[]
  meta?: Meta
  query: Record<string, string | undefined>
  userNames: Record<string, string>
}) {
  const page = meta?.page ?? 1
  const totalPages = meta?.total_pages ?? 0

  return (
    <div className="overflow-x-auto rounded-xl border bg-surface">
      <table className="w-full min-w-[900px] text-left text-sm">
        <thead className="border-b text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Atleta / solicitante</th>
            <th className="px-5 py-3 font-medium">Plan</th>
            <th className="px-5 py-3 font-medium">Importe</th>
            <th className="px-5 py-3 font-medium">Vigencia / solicitud</th>
            <th className="px-5 py-3 font-medium">Estado</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {entries.map((entry) => {
            if (entry.kind === 'request') {
              const { request } = entry
              return (
                <tr key={`request:${request.request_id}`}>
                  <td className="px-5 py-4">
                    <UserLink userId={request.user_id} fullName={userNames[request.user_id]} />
                  </td>
                  <td className="px-5 py-4 font-medium">{request.plan_name}</td>
                  <td className="px-5 py-4">{formatCurrency(request.requested_amount)}</td>
                  <td className="px-5 py-4 text-muted">
                    Solicitud: {formatCreatedAt(request.created_at)}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-900">
                        Pendiente
                      </span>
                      <ConfirmPlanRequestPayment
                        request={request}
                        athleteName={userNames[request.user_id]}
                      />
                    </div>
                  </td>
                </tr>
              )
            }

            const row = toMembershipView(entry.membership)
            return (
              <tr key={`membership:${row.membership_id}`}>
                <td className="px-5 py-4">
                  <UserLink userId={row.user_id} fullName={userNames[row.user_id]} />
                </td>
                <td className="px-5 py-4 font-medium">{row.plan_name}</td>
                <td className="px-5 py-4">{row.amountLabel}</td>
                <td className="px-5 py-4 text-muted">
                  {row.startDateLabel} → {row.endDateLabel}
                </td>
                <td className="px-5 py-4">
                  <MembershipStatusSelect
                    membershipId={row.membership_id}
                    status={row.status}
                  />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <div className="flex items-center justify-between border-t px-5 py-3 text-sm">
        <span className="text-muted">
          {meta?.total ?? 0} registros · página {page} de {totalPages}
        </span>
        <div className="flex gap-2">
          {page > 1 ? (
            <Link href={buildHref(page - 1, query)} className="rounded-lg border px-3 py-2">
              anterior
            </Link>
          ) : (
            <span className="rounded-lg border px-3 py-2 text-muted">anterior</span>
          )}
          {totalPages > 0 && page < totalPages ? (
            <Link href={buildHref(page + 1, query)} className="rounded-lg border px-3 py-2">
              siguiente
            </Link>
          ) : (
            <span className="rounded-lg border px-3 py-2 text-muted">siguiente</span>
          )}
        </div>
      </div>
    </div>
  )
}

function UserLink({ userId, fullName }: { userId: string; fullName?: string }) {
  const label = fullName ?? userId.slice(0, 8)
  return (
    <Link
      href={`/admin/users?q=${encodeURIComponent(fullName ?? userId)}`}
      className={fullName ? 'font-medium' : 'font-mono text-xs'}
      title={fullName}
    >
      {label}
    </Link>
  )
}
