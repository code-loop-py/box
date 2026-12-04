import type { Metadata } from 'next'
import { WodDetailView } from '@/components/features/admin/wod-detail-view'

export const metadata: Metadata = {
  title: 'Detalle de turno · BOX',
}

export default function WodDetailPage() {
  return <WodDetailView />
}
