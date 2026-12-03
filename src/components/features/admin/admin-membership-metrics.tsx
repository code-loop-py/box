import { formatAmount, type MembershipMetricsData } from '@/lib/admin-view'

export function AdminMembershipMetrics({
  total,
  active,
  expired,
  totalAmount,
}: MembershipMetricsData) {
  const items = [
    { value: String(active), label: 'Membresías vigentes' },
    { value: String(expired), label: 'Membresías vencidas' },
    { value: String(total), label: 'Pagos registrados' },
    { value: formatAmount(totalAmount), label: 'Total cobrado' },
  ]

  return (
    <div
      data-testid="membership-metrics"
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      {items.map((item) => (
        <div key={item.label} className="rounded-xl border bg-surface p-5">
          <p className="text-2xl font-semibold tracking-tight">{item.value}</p>
          <p className="mt-1 text-xs text-muted">{item.label}</p>
        </div>
      ))}
    </div>
  )
}
