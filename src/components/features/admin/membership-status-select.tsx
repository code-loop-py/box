'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { updateMembershipStatusAction } from '@/actions/admin'
import { MembershipStatusBadge } from '@/components/ui/membership-status-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { getMembershipLabel, STATUS_TRANSITIONS } from '@/lib/membership-display'
import type { MembershipStatus } from '@/types/api'

export function MembershipStatusSelect({
  membershipId,
  status,
}: {
  membershipId: string
  status: MembershipStatus
}) {
  const router = useRouter()
  const [localStatus, setLocalStatus] = useState<{
    base: MembershipStatus
    value: MembershipStatus
  } | null>(null)
  const value = localStatus?.base === status ? localStatus.value : status
  const [error, setError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const options = STATUS_TRANSITIONS[value]

  if (options.length === 0) {
    return <MembershipStatusBadge status={value} />
  }

  async function handleChange(next: MembershipStatus) {
    if (pending || next === value) return

    setError(null)
    setPending(true)
    const result = await updateMembershipStatusAction(
      membershipId,
      next as 'ACTIVE' | 'FROZEN' | 'CANCELLED',
    )
    setPending(false)
    if (!result.ok) {
      setError(result.message ?? 'No se pudo cambiar el estado.')
      return
    }
    setLocalStatus({ base: status, value: next })
    router.refresh()
  }

  return (
    <div>
      <Select
        value={value}
        onValueChange={(next) => {
          const nextStatus = options.find((option) => option === next)
          if (nextStatus) void handleChange(nextStatus)
        }}
      >
        <SelectTrigger
          aria-label="Cambiar estado de la membresía"
          disabled={pending}
          className="h-8 min-w-28 px-2 py-1 text-xs"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={value}>{getMembershipLabel(value)}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {getMembershipLabel(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p role="alert" className="mt-1 max-w-48 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
