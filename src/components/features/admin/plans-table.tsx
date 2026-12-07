import Link from 'next/link'
import { PlanActions } from '@/components/features/admin/plan-actions'
import { formatCurrency } from '@/lib/membership-display'
import { getPlanDurationLabel } from '@/lib/plans'
import type { Meta, Plan } from '@/types/api'

function buildHref(page: number, query: Record<string, string | undefined>) {
  const params = new URLSearchParams()
  Object.entries(query).forEach(([key, value]) => {
    if (value) params.set(key, value)
  })
  params.set('page', String(page))
  return `/admin/plans?${params.toString()}`
}

export function PlansTable({
  plans,
  meta,
  query,
}: {
  plans: Plan[]
  meta?: Meta
  query: Record<string, string | undefined>
}) {
  const page = meta?.page ?? 1
  const totalPages = meta?.total_pages ?? 0
  const canGoBack = page > 1
  const canGoNext = totalPages > 0 && page < totalPages

  return (
    <div className="overflow-x-auto rounded-xl border bg-surface">
      <table className="w-full min-w-[980px] text-left text-sm">
        <thead className="border-b text-xs uppercase tracking-wide text-muted">
          <tr>
            <th className="px-5 py-3 font-medium">Plan</th>
            <th className="px-5 py-3 font-medium">Duración</th>
            <th className="px-5 py-3 font-medium">Precio base</th>
            <th className="px-5 py-3 font-medium">Precio final</th>
            <th className="px-5 py-3 font-medium">Promoción</th>
            <th className="px-5 py-3 font-medium">Estado</th>
            <th className="px-5 py-3 font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y">
          {plans.map((plan) => (
            <tr key={plan.plan_id}>
              <td className="px-5 py-4">
                <p className="font-medium">{plan.name}</p>
                {plan.benefits && <p className="mt-1 max-w-56 text-xs text-muted">{plan.benefits}</p>}
              </td>
              <td className="px-5 py-4">
                <p>{getPlanDurationLabel(plan.duration)}</p>
                <p className="mt-1 text-xs text-muted">{plan.duration_days} días</p>
              </td>
              <td className="px-5 py-4 text-muted">{formatCurrency(plan.base_price)}</td>
              <td className="px-5 py-4 font-medium">{formatCurrency(plan.final_price)}</td>
              <td className="px-5 py-4">
                {plan.promotion_active ? (
                  <>
                    <p>{plan.promotion_name}</p>
                    <p className="mt-1 text-xs text-muted">
                      {plan.discount_percentage}% · hasta {plan.promotion_valid_until}
                    </p>
                  </>
                ) : (
                  <span className="text-muted">Sin promoción vigente</span>
                )}
              </td>
              <td className="px-5 py-4">
                <span
                  className={`rounded-full border px-2.5 py-1 text-xs ${
                    plan.is_active ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'text-muted'
                  }`}
                >
                  {plan.is_active ? 'Activo' : 'Inactivo'}
                </span>
                <p className="mt-1 text-xs text-muted">{plan.membership_count} membresías</p>
              </td>
              <td className="px-5 py-4">
                <PlanActions plan={plan} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between border-t px-5 py-3 text-sm">
        <span className="text-muted">
          {meta?.total ?? 0} planes · página {page} de {totalPages}
        </span>
        <div className="flex gap-2">
          {canGoBack ? (
            <Link href={buildHref(page - 1, query)} className="rounded-lg border px-3 py-2 text-sm">
              anterior
            </Link>
          ) : (
            <span className="rounded-lg border px-3 py-2 text-sm text-muted">anterior</span>
          )}
          {canGoNext ? (
            <Link href={buildHref(page + 1, query)} className="rounded-lg border px-3 py-2 text-sm">
              siguiente
            </Link>
          ) : (
            <span className="rounded-lg border px-3 py-2 text-sm text-muted">siguiente</span>
          )}
        </div>
      </div>
    </div>
  )
}
