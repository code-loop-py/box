'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateUserAction } from '@/actions/admin'
import { Modal } from '@/components/ui/modal'
import type { Role, UserItem } from '@/types/api'

export function EditUserForm({
  open,
  onClose,
  user,
  isSelf,
  onSuccessNotice,
}: {
  open: boolean
  onClose: () => void
  user: UserItem
  isSelf: boolean
  onSuccessNotice?: (message: string) => void
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [requestId, setRequestId] = useState<string | undefined>()
  const [fields, setFields] = useState<Record<string, string>>({})
  const [role, setRole] = useState<Role>(user.role)

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    setRequestId(undefined)
    setFields({})

    const result = await updateUserAction(user.user_id, {
      full_name: String(form.get('full_name') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim() || null,
      emergency_contact: String(form.get('emergency_contact') ?? '').trim() || null,
      // Un ADMIN edita sus datos personales, pero no su rol.
      // La baja se hace sólo desde Eliminar; la edición no reactiva cuentas.
      ...(isSelf ? {} : { role }),
    })

    setPending(false)
    if (!result.ok) {
      setError(
        `${result.code ? `[${result.code}] ` : ''}${result.message ?? 'No se pudo actualizar el usuario.'}`,
      )
      setRequestId(result.requestId)
      setFields(result.fields ?? {})
      return
    }

    onSuccessNotice?.(result.message ?? 'Usuario actualizado')
    onClose()
    router.refresh()
  }

  return (
    <Modal open={open} title="Editar usuario" onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field
          label="Nombre completo"
          name="full_name"
          defaultValue={user.full_name}
          error={fields.full_name}
          minLength={2}
          maxLength={150}
          required
        />
        <Field
          label="Email"
          name="email"
          defaultValue={user.email}
          readOnly
          hint="El email no se edita en esta versión."
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Teléfono"
            name="phone"
            defaultValue={user.phone ?? ''}
            error={fields.phone}
          />
          <Field
            label="Contacto de emergencia"
            name="emergency_contact"
            defaultValue={user.emergency_contact ?? ''}
            error={fields.emergency_contact}
            maxLength={150}
          />
        </div>
        <label className="block text-sm font-medium">
          Rol
          <select
            name="role"
            value={role}
            onChange={(event) => setRole(event.target.value as Role)}
            disabled={isSelf}
            className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm disabled:bg-zinc-100"
          >
            <option value="ATHLETE">Atleta</option>
            <option value="COACH">Entrenador</option>
            <option value="ADMIN">Administrador</option>
          </select>
          {isSelf && <span className="mt-1 block text-xs text-muted">No podés cambiar tu propio rol.</span>}
          {fields.role && <span className="mt-1 block text-xs text-red-700">{fields.role}</span>}
        </label>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {error}
            {requestId && <span className="mt-1 block font-mono text-xs">{requestId}</span>}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2.5 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            aria-busy={pending}
            className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? 'Guardando…' : 'Guardar cambios'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({
  label,
  error,
  hint,
  ...props
}: { label: string; error?: string; hint?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400 read-only:bg-zinc-100"
        aria-invalid={Boolean(error)}
        {...props}
      />
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  )
}
