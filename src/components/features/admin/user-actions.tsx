'use client'

import { useState } from 'react'
import { DeleteUserButton } from '@/components/features/admin/delete-user-button'
import { EditUserForm } from '@/components/features/admin/edit-user-form'
import { Button } from '@/components/ui/button'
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
        <Button
          type="button"
          variant="secondary"
          onClick={() => setEditing(true)}
          className="h-9 rounded-lg px-3 py-2 text-sm font-normal"
        >
          Editar
        </Button>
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
