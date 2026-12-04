import { Suspense } from 'react'
import type { Metadata } from 'next'
import { ClassesView } from '@/components/features/classes/classes-view'
import { ClassSkeleton } from '@/components/features/classes/class-skeleton'

export const metadata: Metadata = {
  title: 'Explorar y reservar clases · BOX',
}

export default function ClassesPage() {
  return (
    <Suspense fallback={<ClassSkeleton />}>
      <ClassesView />
    </Suspense>
  )
}
