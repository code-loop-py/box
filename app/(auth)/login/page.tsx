import { Suspense } from 'react'
import type { Metadata } from 'next'
import { LoginForm } from '@/components/features/auth/login-form'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Ingresar — BOX',
}

export default function LoginPage() {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full max-w-sm rounded-2xl" />}>
      <LoginForm />
    </Suspense>
  )
}
