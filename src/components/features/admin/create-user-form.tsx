'use client'

import { ExternalLink as ExternalLinkIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { inviteUserAction } from '@/actions/admin'
import { Modal } from '@/components/ui/modal'
import { SelectField } from '@/components/ui/select-field'
import type { InviteUserResponse, Role } from '@/types/api'

const ROLE_OPTIONS = [
  { value: 'ATHLETE', label: 'Atleta' },
  { value: 'COACH', label: 'Entrenador' },
  { value: 'ADMIN', label: 'Administrador' },
]

export function CreateUserForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [requestId, setRequestId] = useState<string | undefined>()
  const [fields, setFields] = useState<Record<string, string>>({})
  const [role, setRole] = useState<Role>('ATHLETE')
  const [created, setCreated] = useState<InviteUserResponse | null>(null)
  const [formKey, setFormKey] = useState(0)

  function reset() {
    setError(null)
    setRequestId(undefined)
    setFields({})
    setRole('ATHLETE')
    setCreated(null)
    setFormKey((value) => value + 1)
  }

  function handleClose() {
    reset()
    onClose()
  }

  function handleSuccessClose() {
    reset()
    onClose()
    router.refresh()
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    setPending(true)
    setError(null)
    setRequestId(undefined)
    setFields({})

    const result = await inviteUserAction({
      full_name: String(form.get('full_name') ?? ''),
      email: String(form.get('email') ?? ''),
      phone: String(form.get('phone') ?? ''),
      emergency_contact: String(form.get('emergency_contact') || '') || undefined,
      role,
    })

    setPending(false)
    if (!result.ok) {
      setError(result.message ?? 'No se pudo crear el usuario.')
      setRequestId(result.requestId)
      const nextFields = { ...(result.fields ?? {}) }
      // USER_EMAIL_TAKEN no trae `details`: el backend sólo expone el code.
      if (result.code === 'USER_EMAIL_TAKEN') {
        nextFields.email = result.message ?? 'Ya existe un usuario con ese email.'
      }
      setFields(nextFields)
      return
    }
    setCreated(result.data ?? null)
  }

  const activationUrl = created
    ? activationUrlFromWhatsappUrl(created.invitation.whatsapp_url)
    : null

  if (created) {
    return (
      <Modal open={open} title="+ Nuevo usuario" onClose={handleSuccessClose}>
        <div className="space-y-4" role="status">
          <div>
            <p className="text-sm font-medium">Usuario creado</p>
            <p className="mt-1 text-sm text-muted">
              {created.user.full_name} · {created.user.email}
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-lg border p-3">
            <div className="min-w-0">
              <p className="text-sm font-medium">Invitación por WhatsApp</p>
              <p className="mt-0.5 text-xs text-muted">
                El link vence el{' '}
                {new Intl.DateTimeFormat('es-PY', { dateStyle: 'medium' }).format(
                  new Date(created.invitation.expires_at),
                )}
                .
              </p>
              {activationUrl && (
                <a
                  href={activationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-flex items-center gap-1 text-xs text-brand hover:underline"
                >
                  Abrir link de activación
                  <ExternalLinkIcon className="size-3" />
                </a>
              )}
            </div>
            <a
              href={created.invitation.whatsapp_url}
              target="_blank"
              rel="noreferrer"
              aria-label={`Enviar invitación por WhatsApp a ${created.user.full_name}`}
              title="Enviar invitación por WhatsApp"
              className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-[#25D366] transition-colors hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              <WhatsAppIcon className="size-5" />
            </a>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={handleSuccessClose}
              className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
            >
              Cerrar
            </button>
          </div>
        </div>
      </Modal>
    )
  }

  return (
    <Modal open={open} title="+ Nuevo usuario" onClose={handleClose}>
      <form key={formKey} className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Nombre completo" name="full_name" error={fields.full_name} required />
        <Field label="Email" name="email" type="email" error={fields.email} required />
        <p className="rounded-lg bg-zinc-50 p-3 text-xs text-muted">
          El usuario va a crear su propia contraseña desde un link que le enviamos por WhatsApp.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Teléfono"
            name="phone"
            type="tel"
            error={fields.phone}
            placeholder="+595981123456"
            required
          />
          <Field
            label="Contacto de emergencia"
            name="emergency_contact"
            error={fields.emergency_contact}
          />
        </div>
        <SelectField
          label="Rol"
          name="role"
          value={role}
          onValueChange={(next) => setRole(next as Role)}
          options={ROLE_OPTIONS}
          required
        />

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            {error}
            {requestId && <span className="mt-1 block font-mono text-xs">{requestId}</span>}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={handleClose} className="rounded-lg border px-4 py-2.5 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? 'Guardando…' : 'Crear usuario'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({
  label,
  name,
  error,
  type = 'text',
  placeholder,
  required,
}: {
  label: string
  name: string
  error?: string
  type?: string
  placeholder?: string
  required?: boolean
}) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        aria-invalid={Boolean(error)}
        className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
      />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  )
}

/** Extrae la URL de activación del texto pre-cargado en el link `wa.me`. */
function activationUrlFromWhatsappUrl(whatsappUrl: string): string | null {
  try {
    const text = new URL(whatsappUrl).searchParams.get('text') ?? ''
    return (
      text
        .match(/https?:\/\/[^\s]+/)?.[0]
        .replace(/[.,;:)]+$/, '') ?? null
    )
  } catch {
    return null
  }
}

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91S17.5 2 12.04 2Zm0 18.13a8.2 8.2 0 0 1-4.18-1.14l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.53 3.69-8.21 8.23-8.21a8.2 8.2 0 0 1 8.22 8.22c0 4.53-3.69 8.22-8.22 8.22Zm4.51-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.4-.12-.56.12-.17.25-.65.81-.8.98-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.24-1.47-1.38-1.72-.14-.25-.01-.38.11-.5.11-.11.25-.29.37-.43.13-.14.17-.25.25-.42.08-.16.04-.3-.02-.42-.06-.12-.56-1.35-.77-1.85-.2-.49-.4-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1s.9 2.44 1.03 2.61c.12.17 1.78 2.71 4.3 3.8.6.26 1.07.42 1.44.54.6.19 1.15.17 1.58.1.48-.07 1.47-.6 1.68-1.18.21-.58.21-1.07.14-1.18-.06-.1-.23-.16-.48-.28Z" />
    </svg>
  )
}
