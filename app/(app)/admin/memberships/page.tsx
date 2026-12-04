import { Suspense } from 'react'
import type { Metadata } from 'next'
import { AdminMembershipsView } from '@/components/features/admin/admin-memberships-view'

export const metadata: Metadata = {
  title: 'Membresías y pagos · BOX',
}

export default function AdminMembershipsPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" />}>
      <AdminMembershipsView />
    </Suspense>
  )
}
