import { apiRequest } from '@/api/client'
import type { InviteUserResponse, Role, UserItem } from '@/types/api'

export type ListUsersParams = {
  page?: number
  limit?: number
  role?: Role
  is_active?: boolean
  q?: string
  sort?: 'created_at' | 'full_name' | 'email'
  order?: 'asc' | 'desc'
}

export type InviteUserPayload = {
  email: string
  full_name: string
  phone: string
  emergency_contact?: string
  role?: Role
}

export async function listUsers(token: string, params: ListUsersParams = {}) {
  const result = await apiRequest<UserItem[]>('/users', { token, query: params })
  return { users: result.data, meta: result.meta }
}

export async function getUserById(token: string, userId: string) {
  const { data } = await apiRequest<UserItem>(`/users/${userId}`, { token })
  return data
}

export async function resolveUserNames(
  token: string,
  users: Array<Pick<UserItem, 'user_id' | 'full_name'>>,
  userIds: string[],
): Promise<Record<string, string>> {
  const names = new Map(users.map((user) => [user.user_id, user.full_name]))
  const missing = Array.from(new Set(userIds)).filter((userId) => !names.has(userId))

  const resolved = await Promise.allSettled(missing.map((userId) => getUserById(token, userId)))
  resolved.forEach((result, index) => {
    const userId = missing[index]
    if (result.status === 'fulfilled' && userId) {
      names.set(userId, result.value.full_name)
    }
  })

  return Object.fromEntries(names)
}

export async function inviteUser(token: string, payload: InviteUserPayload) {
  const { data } = await apiRequest<InviteUserResponse>('/users/invitations', {
    method: 'POST',
    token,
    body: payload,
  })
  return data
}

export type UpdateUserPayload = {
  full_name?: string
  phone?: string | null
  emergency_contact?: string | null
  role?: Role
}

export async function updateUser(token: string, userId: string, payload: UpdateUserPayload) {
  const { data } = await apiRequest<UserItem>(`/users/${userId}`, {
    method: 'PATCH',
    token,
    body: payload,
  })
  return data
}

export async function deleteUser(token: string, userId: string) {
  return apiRequest<{ user_id: string; is_active: boolean }>(`/users/${userId}`, {
    method: 'DELETE',
    token,
  })
}
