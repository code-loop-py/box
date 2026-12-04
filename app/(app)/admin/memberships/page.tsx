import { Suspense } from 'react'
import type { Metadata } from 'next'
import { AdminMembershipsSkeleton } from '@/components/features/admin/admin-memberships-skeleton'
import { AdminMembershipsView } from '@/components/features/admin/admin-memberships-view'

export const metadata: Metadata = {
  title: 'Membresías y pagos · BOX',
}

export default function AdminMembershipsPage() {
  return (
    <Suspense fallback={<AdminMembershipsSkeleton />}>
      <AdminMembershipsView />
    </Suspense>
  )
}
