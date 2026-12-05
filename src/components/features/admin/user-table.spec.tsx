import { createElement } from 'react'
import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { UserTable } from './user-table'
import type { Meta, UserItem } from '@/types/api'

// Link de Next necesita el router de la app; acá sólo se valida el href.
vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    createElement('a', { href, ...props }, children),
}))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('@/actions/admin', () => ({
  updateUserAction: vi.fn(),
  deleteUserAction: vi.fn(),
}))

afterEach(cleanup)

const user: UserItem = {
  user_id: 'u-1',
  email: 'camila@box-core.test',
  full_name: 'Camila Ruiz',
  phone: null,
  emergency_contact: null,
  role: 'COACH',
  is_active: true,
  // «Hoy» depende del reloj; se calcula en cada corrida para no quedar obsoleto.
  created_at: new Date().toISOString(),
}

const meta = (overrides: Partial<Meta> = {}): Meta => ({
  page: 1,
  limit: 20,
  total: 1,
  total_pages: 1,
  ...overrides,
})

describe('UserTable', () => {
  it('muestra nombre, rol y Alta con la etiqueta del box', () => {
    render(<UserTable users={[user]} meta={meta()} query={{}} currentUserId="otro" />)

    expect(screen.getByText('Camila Ruiz')).toBeInTheDocument()
    expect(screen.getByText('camila@box-core.test')).toBeInTheDocument()
    expect(screen.getByText('Entrenador')).toBeInTheDocument()
    expect(screen.getAllByText(/Hoy, \d{2}:\d{2}/).length).toBeGreaterThan(0)
  })

  it('no muestra la columna Estado ni etiquetas de baja', () => {
    render(
      <UserTable
        users={[{ ...user, is_active: false }]}
        meta={meta()}
        query={{}}
        currentUserId="otro"
      />,
    )

    expect(screen.queryByRole('columnheader', { name: 'Estado' })).not.toBeInTheDocument()
    expect(screen.queryByText('Activo')).not.toBeInTheDocument()
    expect(screen.queryByText('Inactivo')).not.toBeInTheDocument()
  })

  it('deshabilita «siguiente» cuando meta.total_pages === 0', () => {
    render(<UserTable users={[]} meta={meta({ total: 0, total_pages: 0 })} query={{}} currentUserId="otro" />)

    expect(screen.queryByRole('link', { name: 'siguiente' })).not.toBeInTheDocument()
    expect(screen.getByText('siguiente')).toHaveClass('text-muted')
    expect(screen.queryByRole('link', { name: 'anterior' })).not.toBeInTheDocument()
  })

  it('habilita «siguiente» con page < total_pages y conserva la query', () => {
    render(
      <UserTable
        users={[user]}
        meta={meta({ page: 1, total: 60, total_pages: 3 })}
        query={{ q: 'Camila', role: 'COACH' }}
        currentUserId="otro"
      />,
    )

    expect(screen.getByRole('link', { name: 'siguiente' })).toHaveAttribute(
      'href',
      '/admin/users?q=Camila&role=COACH&page=2',
    )
  })

  it('deshabilita «siguiente» en la última página', () => {
    render(
      <UserTable users={[user]} meta={meta({ page: 3, total: 60, total_pages: 3 })} query={{}} currentUserId="otro" />,
    )

    expect(screen.queryByRole('link', { name: 'siguiente' })).not.toBeInTheDocument()
  })

  it('muestra Editar y Eliminar habilitados para otra fila', () => {
    render(<UserTable users={[user]} meta={meta()} query={{}} currentUserId="otro" />)

    const editButton = screen.getByRole('button', { name: 'Editar' })
    const deleteButton = screen.getByRole('button', { name: 'Eliminar' })

    expect(editButton).toBeEnabled()
    expect(editButton).toHaveClass('h-9', 'px-3', 'py-2', 'text-sm', 'bg-brand-soft')
    expect(deleteButton).toBeEnabled()
    expect(deleteButton).toHaveClass('h-9', 'px-3', 'py-2', 'text-sm', 'bg-[#fff1ee]', 'text-[#b42318]')
    expect(screen.getByRole('columnheader', { name: 'Acciones' })).toBeInTheDocument()
  })

  it('avisa en el diálogo al intentar eliminar la fila del ADMIN en sesión', async () => {
    const userEventApi = userEvent.setup()
    render(<UserTable users={[user]} meta={meta()} query={{}} currentUserId="u-1" />)

    expect(screen.getByRole('button', { name: 'Editar' })).toBeEnabled()
    expect(screen.getByRole('button', { name: 'Eliminar' })).toBeEnabled()
    expect(screen.queryByText(/No podés eliminar tu propia cuenta/)).not.toBeInTheDocument()

    await userEventApi.click(screen.getByRole('button', { name: 'Eliminar' }))

    const dialog = screen.getByRole('dialog', { name: 'Eliminar usuario' })
    expect(
      within(dialog).getByText(/No podés eliminar tu propia cuenta/),
    ).toBeInTheDocument()
    expect(within(dialog).queryByRole('button', { name: 'Eliminar' })).not.toBeInTheDocument()
    expect(within(dialog).getByText('Cerrar')).toBeInTheDocument()
  })
})
