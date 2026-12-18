import type { Metadata } from 'next'
import { ActivateAccountForm } from '@/components/features/auth/activate-account-form'

export const metadata: Metadata = {
  title: 'Crear contraseña — BOX',
}

export default async function ActivateAccountPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params
  return <ActivateAccountForm token={token} />
}
