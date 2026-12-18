import { apiRequest } from '@/api/client'
import type {
  InvitationInfo,
  LoginRequest,
  LoginResponse,
} from '@/types/api'

export function login(body: LoginRequest) {
  return apiRequest<LoginResponse>('/auth/login', {
    method: 'POST',
    body,
  })
}

/** Valida el token del link de activación antes de mostrar el formulario. */
export function getInvitation(token: string) {
  return apiRequest<InvitationInfo>(`/auth/invitations/${encodeURIComponent(token)}`)
}

/** Define la contraseña y devuelve una sesión ya iniciada. */
export function acceptInvitation(token: string, password: string) {
  return apiRequest<LoginResponse>(
    `/auth/invitations/${encodeURIComponent(token)}/accept`,
    {
      method: 'POST',
      body: { password },
    },
  )
}
