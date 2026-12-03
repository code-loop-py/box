'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { deleteUserAction } from '@/actions/admin'
import { ConfirmDialog } from '@/components/features/admin/confirm-dialog'
import type { UserItem } from '@/types/api'

export function DeleteUserButton({ user, isSelf }: { user: UserItem; isSelf: boolean }) {
  const router = useRouter()
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-lg border border-red-300 px-3 py-1.5 text-xs text-red-700"
      >
        Eliminar
      </button>
      <ConfirmDialog
        open={open}
        title="Eliminar usuario"
        description={
          isSelf
            ? 'No podés eliminar tu propia cuenta. La baja de tu cuenta debe realizarla otro administrador.'
            : `¿Eliminar a ${user.full_name} (${user.email})? El usuario quedará inactivo y no podrá iniciar sesión. Sus reservas y membresías se conservan.`
        }
        confirmLabel="Eliminar"
        cancelLabel={isSelf ? 'Cerrar' : 'Cancelar'}
        hideConfirm={isSelf}
        onCancel={() => setOpen(false)}
        onConfirm={() => deleteUserAction(user.user_id)}
        onSuccessNotice={() => router.refresh()}
      />
    </div>
  )
}
