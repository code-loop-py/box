import { Skeleton } from '@/components/ui/skeleton'

export function AdminUsersSkeleton() {
  return (
    <div role="status" aria-label="Cargando usuarios" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-10 w-32 rounded-lg" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="rounded-xl border bg-surface p-5">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="mt-2 h-3 w-24" />
          </div>
        ))}
      </div>

      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-10 w-64 rounded-lg" />
        <Skeleton className="h-10 w-44 rounded-lg" />
      </div>

      <div className="overflow-x-auto rounded-xl border bg-surface">
        <div className="min-w-[840px]">
          <div className="grid grid-cols-[1.4fr_1.6fr_0.8fr_1fr_0.8fr] gap-4 border-b px-5 py-4">
            {[0, 1, 2, 3, 4].map((key) => (
              <Skeleton key={key} className="h-3 w-16" />
            ))}
          </div>
          {[0, 1, 2, 3, 4, 5].map((key) => (
            <div
              key={key}
              className="grid grid-cols-[1.4fr_1.6fr_0.8fr_1fr_0.8fr] items-center gap-4 border-b px-5 py-4 last:border-b-0"
            >
              <div className="flex items-center gap-3">
                <Skeleton className="size-8 rounded-full" />
                <Skeleton className="h-4 w-28" />
              </div>
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-6 w-20 rounded-full" />
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20 rounded-lg" />
            </div>
          ))}
          <div className="flex items-center justify-between border-t px-5 py-3">
            <Skeleton className="h-4 w-32" />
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
