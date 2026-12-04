import type { Metadata } from 'next'
import { BookingsView } from '@/components/features/bookings/bookings-view'

export const metadata: Metadata = {
  title: 'Mis reservas · BOX',
}

export default function BookingsPage() {
  return <BookingsView />
}
