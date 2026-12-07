export function PlansSkeleton() {
  return (
    <div aria-label="Cargando planes" className="space-y-6">
      <div className="h-20 animate-pulse rounded-xl bg-brand-soft" />
      <div className="h-12 animate-pulse rounded-lg bg-brand-soft" />
      <div className="h-72 animate-pulse rounded-xl bg-brand-soft" />
    </div>
  )
}
