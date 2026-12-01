'use client'

import { useState } from 'react'
import { DeleteUserButton } from '@/components/features/admin/delete-user-button'
import { EditUserForm } from '@/components/features/admin/edit-user-form'
import type { UserItem } from '@/types/api'

export function UserActions({
  user,
  currentUserId,
}: {
  user: UserItem
  currentUserId: string
}) {
  const [editing, setEditing] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const isSelf = user.user_id === currentUserId

  return (
    <div className="flex flex-col gap-1">
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="rounded-lg border px-3 py-1.5 text-xs"
        >
          Editar
        </button>
        <DeleteUserButton user={user} isSelf={isSelf} />
      </div>
      {notice && (
        <span role="status" className="text-xs text-emerald-700">
          {notice}
        </span>
      )}
      <EditUserForm
        open={editing}
        onClose={() => setEditing(false)}
        user={user}
        isSelf={isSelf}
        onSuccessNotice={setNotice}
      />
    </div>
  )
}
