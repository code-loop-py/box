import { Skeleton } from '@/components/ui/skeleton'

export default function AdminLoading() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando administración">
      <Skeleton className="h-8 w-56 rounded-lg" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="rounded-xl border bg-surface p-5">
            <Skeleton className="h-7 w-16" />
            <Skeleton className="mt-2 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="space-y-5 rounded-xl border bg-surface p-5">
        <div className="flex items-center justify-between border-b pb-4">
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-9 w-28 rounded-lg" />
        </div>
        {[0, 1, 2, 3, 4].map((key) => (
          <div key={key} className="flex items-center gap-4 border-b pb-4 last:border-b-0">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="ml-auto h-4 w-24" />
          </div>
        ))}
      </div>
    </div>
  )
}
