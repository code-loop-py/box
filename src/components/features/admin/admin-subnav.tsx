'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from '@/components/providers/session-provider'
import type { Role } from '@/types/api'

const LINKS: Array<{ href: string; label: string; roles: Role[] }> = [
  { href: '/admin', label: 'Resumen', roles: ['ADMIN'] },
  { href: '/admin/users', label: 'Usuarios', roles: ['ADMIN', 'COACH'] },
  { href: '/admin/schedule', label: 'Agenda turnos', roles: ['ADMIN', 'COACH'] },
  { href: '/admin/memberships', label: 'Membresías y pagos', roles: ['ADMIN'] },
  { href: '/admin/plans', label: 'Planes', roles: ['ADMIN', 'COACH'] },
]

export function AdminSubnav() {
  const pathname = usePathname()
  const { user } = useSession()
  const links = LINKS.filter((link) => link.roles.includes(user.role))

  return (
    <nav
      aria-label="Navegación de administración"
      className="mb-8 flex gap-1 overflow-x-auto border-b"
    >
      {links.map((link) => {
        const active =
          link.href === '/admin' ? pathname === '/admin' : pathname.startsWith(link.href)
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? 'page' : undefined}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm ${
              active
                ? 'border-brand font-medium text-foreground'
                : 'border-transparent text-muted hover:text-foreground'
            }`}
          >
            {link.label}
          </Link>
        )
      })}
    </nav>
  )
}
