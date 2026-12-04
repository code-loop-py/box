import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LoginForm } from '@/components/features/auth/login-form'

export const metadata: Metadata = {
  title: 'Ingresar — BOX',
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="h-96 w-full max-w-sm animate-pulse rounded-2xl bg-surface" />}>
      <LoginForm />
    </Suspense>
  )
}
