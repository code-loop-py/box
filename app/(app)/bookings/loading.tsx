import { BookingsSkeleton } from '@/components/features/bookings/bookings-skeleton'
import { Skeleton } from '@/components/ui/skeleton'

export default function Loading() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-8 w-56 rounded-lg" />
      <Skeleton className="h-5 w-72 max-w-full rounded-lg" />
      <BookingsSkeleton />
    </div>
  )
}
