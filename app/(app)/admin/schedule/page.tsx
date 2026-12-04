import type { Metadata } from 'next'
import { ScheduleView } from '@/components/features/admin/schedule-view'

export const metadata: Metadata = {
  title: 'Agenda de turnos · BOX',
}

export default function SchedulePage() {
  return <ScheduleView />
}
