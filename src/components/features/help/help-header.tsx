'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'
import { ArrowLeftIcon, LogInIcon } from 'lucide-react'
import { getClientToken } from '@/lib/client-session'

const subscribeNoop = () => () => {}
const getClientSnapshot = () => Boolean(getClientToken())
const getServerSnapshot = () => false

export function HelpHeader() {
  const hasSession = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot,
  )

  return (
    <header className="border-b bg-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link
            href={hasSession ? '/' : '/login'}
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 rounded-lg"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-sm font-bold text-white">
              B
            </span>
            <span className="text-lg font-semibold tracking-[0.2em]">BOX</span>
          </Link>
          <span className="hidden h-5 w-px bg-line sm:inline-block" aria-hidden="true" />
          <span className="hidden text-sm text-muted sm:inline">Centro de ayuda</span>
        </div>

        <Link
          href={hasSession ? '/' : '/login'}
          className="inline-flex items-center gap-2 rounded-lg border bg-surface px-3.5 py-2 text-sm font-medium hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
        >
          {hasSession ? (
            <>
              <ArrowLeftIcon aria-hidden="true" className="size-4" />
              <span>Volver al portal</span>
            </>
          ) : (
            <>
              <LogInIcon aria-hidden="true" className="size-4" />
              <span>Ingresar</span>
            </>
          )}
        </Link>
      </div>
    </header>
  )
}
