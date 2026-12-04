'use client'

import { getMyBookings } from '@/api/bookings'
import { BookingList } from '@/components/features/bookings/booking-list'
import { BookingsEmptyState } from '@/components/features/bookings/bookings-empty-state'
import { BookingsError } from '@/components/features/bookings/bookings-error'
import { BookingsSkeleton } from '@/components/features/bookings/bookings-skeleton'
import { MembershipChip } from '@/components/features/memberships/membership-chip'
import { useSession } from '@/components/providers/session-provider'
import { PageHeader } from '@/components/ui/page-header'
import { useApiData } from '@/hooks/use-api-data'
import { filterActive, sortByStartTime, toBookingView } from '@/lib/booking-view'
import { getErrorMessage } from '@/lib/errors'

export function BookingsView() {
  const { membership } = useSession()
  const state = useApiData((token) => getMyBookings(token), [])

  if (state.status === 'loading') return <BookingsSkeleton />

  if (state.status === 'error') {
    return (
      <BookingsError
        code={state.error.code}
        message={getErrorMessage(state.error.code, state.error.message)}
        requestId={state.error.requestId}
        onRetry={state.reload}
      />
    )
  }

  const views = sortByStartTime(
    filterActive(state.data.map((booking) => toBookingView(booking))),
  )

  return (
    <div>
      <PageHeader
        eyebrow="BOX · Atleta"
        title="Mis reservas"
        subtitle="Tu entrenamiento, organizado."
        actions={<MembershipChip planName={membership?.planName ?? null} />}
      />
      {views.length === 0 ? <BookingsEmptyState /> : <BookingList bookings={views} />}
    </div>
  )
}
