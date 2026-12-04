import { Skeleton } from '@/components/ui/skeleton'

/** Skeleton compartido por `loading.tsx` y el boundary de la página. */
export function ClassSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando clases" aria-live="polite">
      <Skeleton className="h-5 w-40 rounded-lg" />
      <div className="flex gap-2 overflow-hidden">
        {[0, 1, 2, 3, 4].map((key) => (
          <Skeleton key={key} className="h-10 w-20 shrink-0 rounded-lg" />
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="space-y-5 rounded-xl border bg-surface p-5">
            <div className="flex items-center justify-between">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-8 w-16 rounded-full" />
            </div>
            <Skeleton className="h-4 w-40" />
            <div className="space-y-3">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-4/5" />
            </div>
            <Skeleton className="h-10 w-full rounded-lg" />
          </div>
        ))}
      </div>
      <span className="sr-only">Cargando clases…</span>
    </div>
  )
}
