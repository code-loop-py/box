import { Suspense } from 'react'
import type { Metadata } from 'next'
import { UsersView } from '@/components/features/admin/users-view'

export const metadata: Metadata = {
  title: 'Gestión de usuarios · BOX',
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-surface" />}>
      <UsersView />
    </Suspense>
  )
}
