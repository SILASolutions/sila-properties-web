import type { UIField } from 'payload'

/**
 * One line at the top of a block's form saying what the block is for (BUILD_PROMPTS M5, admin
 * UX). Payload blocks have no description of their own, so a UI field shows it; it stores
 * nothing. Admin text, like field descriptions; not site copy.
 */
export const blockIntro = (description: string): UIField => ({
  name: 'blockIntro',
  type: 'ui',
  admin: {
    components: { Field: '/payload/admin-components/BlockIntro#BlockIntro' },
    custom: { description },
  },
})
