'use client'

import { usePathname } from 'next/navigation'
import { AdminSubnav } from '@/components/features/admin/admin-subnav'
import { useSession } from '@/components/providers/session-provider'

const COACH_ALLOWED_PREFIXES = ['/admin/schedule', '/admin/users', '/admin/plans']

function canAccess(pathname: string, role: string): boolean {
  if (role === 'ADMIN') return true
  if (role === 'COACH') {
    return COACH_ALLOWED_PREFIXES.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    )
  }
  return false
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = useSession()
  const pathname = usePathname()

  if (!canAccess(pathname, user.role)) return <AccessRestricted />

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
        Esta sección no está disponible para tu rol.
      </p>
    </div>
  )
}
