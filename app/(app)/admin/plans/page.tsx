import { Suspense } from 'react'
import type { Metadata } from 'next'
import { PlansSkeleton } from '@/components/features/admin/plans-skeleton'
import { PlansView } from '@/components/features/admin/plans-view'

export const metadata: Metadata = {
  title: 'Planes y promociones · BOX',
}

export default function AdminPlansPage() {
  return (
    <Suspense fallback={<PlansSkeleton />}>
      <PlansView />
    </Suspense>
  )
}
