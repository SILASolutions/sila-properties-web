import type { Payload } from 'payload'
import { describe, expect, it, vi } from 'vitest'

import { nameOf, seedSuperAdmins } from './admins'

describe('the seed’s super admins', () => {
  it('names a new account from its address', () => {
    expect(nameOf('shivam.thakur@example.test')).toBe('Shivam Thakur')
    expect(nameOf('ai@example.test')).toBe('AI')
  })

  it('creates the missing ones as super admins, and promotes an existing one', async () => {
    const existing = { id: 7, email: 'b@example.test', roles: ['editor'] }
    const payload = {
      find: vi.fn(async ({ where }: { where: { email: { equals: string } } }) => ({
        docs: where.email.equals === existing.email ? [existing] : [],
      })),
      create: vi.fn(async () => ({})),
      update: vi.fn(async () => ({})),
    } as unknown as Payload
    const count = await seedSuperAdmins(
      payload,
      ' A@Example.test, b@example.test,not-an-email ,a@example.test',
    )
    expect(count).toBe(2)
    expect(payload.create).toHaveBeenCalledTimes(1)
    expect(payload.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ email: 'a@example.test', roles: ['superAdmin'] }),
        context: { keepRoles: true },
      }),
    )
    expect(payload.update).toHaveBeenCalledWith(
      expect.objectContaining({ id: 7, data: { roles: ['editor', 'superAdmin'] } }),
    )
  })

  it('does nothing without the setting', async () => {
    const payload = { find: vi.fn() } as unknown as Payload
    expect(await seedSuperAdmins(payload, '')).toBe(0)
    expect(payload.find).not.toHaveBeenCalled()
  })
})
