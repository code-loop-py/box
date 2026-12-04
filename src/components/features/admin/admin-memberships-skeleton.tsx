import { Skeleton } from '@/components/ui/skeleton'

export function AdminMembershipsSkeleton() {
  return (
    <div role="status" aria-label="Cargando membresías" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-8 w-72" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-40 rounded-lg" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="rounded-xl border bg-surface p-5">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="mt-2 h-3 w-32" />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-56 rounded-lg" />
        <Skeleton className="h-10 w-44 rounded-lg" />
        <Skeleton className="h-10 w-36 rounded-lg" />
        <Skeleton className="h-10 w-36 rounded-lg" />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-surface">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-[1.4fr_1fr_0.8fr_1.5fr_1fr] gap-4 border-b px-5 py-4">
            {[0, 1, 2, 3, 4].map((key) => (
              <Skeleton key={key} className="h-3 w-16" />
            ))}
          </div>
          {[0, 1, 2, 3, 4].map((key) => (
            <div
              key={key}
              className="grid grid-cols-[1.4fr_1fr_0.8fr_1.5fr_1fr] items-center gap-4 border-b px-5 py-4 last:border-b-0"
            >
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-8 w-28 rounded-lg" />
            </div>
          ))}
          <div className="flex items-center justify-between border-t px-5 py-3">
            <Skeleton className="h-4 w-40" />
            <div className="flex gap-2">
              <Skeleton className="h-9 w-20 rounded-lg" />
              <Skeleton className="h-9 w-20 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
