import { Suspense } from 'react'
import type { Metadata } from 'next'
import { AdminUsersSkeleton } from '@/components/features/admin/admin-users-skeleton'
import { UsersView } from '@/components/features/admin/users-view'

export const metadata: Metadata = {
  title: 'Gestión de usuarios · BOX',
}

export default function AdminUsersPage() {
  return (
    <Suspense fallback={<AdminUsersSkeleton />}>
      <UsersView />
    </Suspense>
  )
}
