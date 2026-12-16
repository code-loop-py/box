import { beforeEach, describe, expect, it, vi } from 'vitest'
import { resolveUserNames } from './admin-users'

const mocks = vi.hoisted(() => ({
  apiRequest: vi.fn(),
}))

vi.mock('@/api/client', () => ({
  apiRequest: mocks.apiRequest,
}))

describe('resolveUserNames', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reuses known names and resolves each missing user only once', async () => {
    mocks.apiRequest.mockResolvedValue({
      data: { user_id: 'user-2', full_name: 'Bruno Méndez' },
    })

    await expect(
      resolveUserNames(
        'admin-token',
        [{ user_id: 'user-1', full_name: 'Camila Ruiz' }],
        ['user-1', 'user-2', 'user-2'],
      ),
    ).resolves.toEqual({
      'user-1': 'Camila Ruiz',
      'user-2': 'Bruno Méndez',
    })
    expect(mocks.apiRequest).toHaveBeenCalledTimes(1)
    expect(mocks.apiRequest).toHaveBeenCalledWith('/users/user-2', { token: 'admin-token' })
  })
})
