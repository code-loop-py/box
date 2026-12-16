import { render, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { PanelGeneralView } from './panel-general-view'

const mocks = vi.hoisted(() => ({
  replace: vi.fn(),
  useApiData: vi.fn(),
  useSession: vi.fn(),
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
}))

vi.mock('@/components/providers/session-provider', () => ({
  useSession: mocks.useSession,
}))

vi.mock('@/hooks/use-api-data', () => ({
  useApiData: mocks.useApiData,
}))

describe('PanelGeneralView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('sends ATHLETE users from the admin panel to the athlete portal', async () => {
    mocks.useSession.mockReturnValue({
      token: 'athlete-token',
      user: {
        user_id: 'athlete-1',
        full_name: 'Lucía González',
        email: 'lucia@example.test',
        role: 'ATHLETE',
      },
    })

    render(<PanelGeneralView />)

    await waitFor(() => expect(mocks.replace).toHaveBeenCalledWith('/inicio'))
    expect(mocks.useApiData).not.toHaveBeenCalled()
  })
})
