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
        disabled={isSelf}
        title={isSelf ? 'No podés eliminar tu propia cuenta' : undefined}
        className="rounded-lg border border-red-300 px-3 py-1.5 text-xs text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
      >
        Eliminar
      </button>
      {isSelf && (
        <span className="text-xs text-muted">No podés eliminar tu propia cuenta</span>
      )}
      <ConfirmDialog
        open={open}
        title="Eliminar usuario"
        description={`¿Eliminar a ${user.full_name} (${user.email})? El usuario quedará inactivo y no podrá iniciar sesión. Sus reservas y membresías se conservan.`}
        confirmLabel="Eliminar"
        onCancel={() => setOpen(false)}
        onConfirm={() => deleteUserAction(user.user_id)}
        onSuccessNotice={() => router.refresh()}
      />
    </div>
  )
}
