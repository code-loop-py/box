'use client'

import { AdminSubnav } from '@/components/features/admin/admin-subnav'
import { useSession } from '@/components/providers/session-provider'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useSession()

  if (user.role !== 'ADMIN') return <AccessRestricted />

  return (
    <div>
      <AdminSubnav />
      {children}
    </div>
  )
}

function AccessRestricted() {
  return (
    <div role="alert" className="rounded-xl border bg-surface p-8">
      <h1 className="text-xl font-semibold">Acceso restringido</h1>
      <p className="mt-2 text-sm text-muted">
        Esta sección está disponible solo para administradores.
      </p>
    </div>
  )
}
