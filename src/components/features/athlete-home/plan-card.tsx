import { CheckIcon } from 'lucide-react'
import { formatCurrency } from '@/lib/membership-display'
import { getPlanDurationLabel } from '@/lib/plans'
import type { Plan, PlanDuration } from '@/types/api'

const DURATION_UNITS: Record<PlanDuration, string> = {
  DAILY: 'día',
  WEEKLY: 'semana',
  BIWEEKLY: '15 días',
  MONTHLY: 'mes',
}

export function PlanCard({
  plan,
  pending,
  onSelect,
}: {
  plan: Plan
  pending: boolean
  onSelect: () => void
}) {
  return (
    <article className="flex h-full flex-col rounded-xl border bg-surface p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{plan.name}</h3>
          <p className="mt-1 text-xs text-muted">{getPlanDurationLabel(plan.duration)}</p>
        </div>
        {plan.promotion_active && (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-900">
            {plan.promotion_name ?? 'Promoción'}
          </span>
        )}
      </div>

      <div className="mt-5">
        {plan.promotion_active && (
          <p className="text-sm text-muted line-through">{formatCurrency(plan.base_price)}</p>
        )}
        <p className="text-2xl font-semibold">
          {formatCurrency(plan.final_price)}
          <span className="ml-1 text-sm font-normal text-muted">
            / {DURATION_UNITS[plan.duration]}
          </span>
        </p>
        {plan.promotion_active && plan.discount_percentage !== null && (
          <p className="mt-1 text-xs font-medium text-emerald-800">
            {plan.discount_percentage}% de descuento
          </p>
        )}
      </div>

      <div className="mt-5 flex-1">
        {plan.benefits ? (
          <p className="flex gap-2 text-sm leading-6">
            <CheckIcon className="mt-1 size-4 shrink-0 text-muted" />
            <span>{plan.benefits}</span>
          </p>
        ) : (
          <p className="text-sm text-muted">Acceso a clases guiadas por coaches.</p>
        )}
      </div>

      <button
        type="button"
        disabled={pending}
        onClick={onSelect}
        className="mt-6 w-full rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {pending ? 'Solicitud pendiente' : 'Solicitar plan'}
      </button>
    </article>
  )
}
