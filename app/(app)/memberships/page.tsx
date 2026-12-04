import type { Metadata } from 'next'
import { MembershipsView } from '@/components/features/memberships/memberships-view'

export const metadata: Metadata = {
  title: 'Membresías y pagos · BOX',
}

export default function MembershipsPage() {
  return <MembershipsView />
}
