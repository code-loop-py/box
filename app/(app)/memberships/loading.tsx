import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando membresías">
      <div className="space-y-3">
        <Skeleton className="h-3 w-36" />
        <Skeleton className="h-8 w-72 max-w-full" />
        <Skeleton className="h-4 w-80 max-w-full" />
      </div>
      <div className="grid w-full grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="space-y-6 rounded-2xl border bg-surface p-6 lg:col-span-2">
          <div className="flex items-center justify-between">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <Skeleton className="h-32 w-full rounded-xl" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-14 rounded-lg" />
            <Skeleton className="h-14 rounded-lg" />
          </div>
        </div>
        <div className="space-y-5 rounded-2xl border bg-surface p-6">
          <Skeleton className="h-5 w-36" />
          {[0, 1, 2].map((key) => (
            <div key={key} className="space-y-2 border-b pb-4 last:border-b-0">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
