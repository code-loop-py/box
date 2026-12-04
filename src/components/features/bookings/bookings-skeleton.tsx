import { Skeleton } from '@/components/ui/skeleton'

export function BookingsSkeleton() {
  return (
    <div role="status" aria-live="polite" aria-label="Cargando reservas" className="space-y-3">
      {[0, 1, 2].map((key) => (
        <div
          key={key}
          data-testid="booking-skeleton"
          className="flex items-center gap-4 rounded-2xl border bg-surface p-5"
        >
          <Skeleton className="size-12 shrink-0 rounded-full" />
          <div className="flex-1 space-y-3">
            <Skeleton className="h-4 w-44 max-w-full" />
            <Skeleton className="h-3 w-64 max-w-full" />
          </div>
          <Skeleton className="h-9 w-24 shrink-0 rounded-lg" />
        </div>
      ))}
    </div>
  )
}
