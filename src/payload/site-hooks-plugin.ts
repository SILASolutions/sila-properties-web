import type { Plugin } from 'payload'

import { auditCollectionChange, auditCollectionDelete, auditGlobalChange } from './hooks/audit'
import {
  revalidateCollectionChange,
  revalidateCollectionDelete,
  revalidateGlobalChange,
} from './hooks/revalidate'

/**
 * Adds the audit and revalidate hooks to every collection and global (CLAUDE.md Payload rules),
 * including those the plugins add. Runs last in the plugin list so it sees them all.
 */
export const siteHooksPlugin = (): Plugin => (config) => ({
  ...config,
  collections: (config.collections ?? []).map((collection) => ({
    ...collection,
    hooks: {
      ...collection.hooks,
      afterChange: [
        ...(collection.hooks?.afterChange ?? []),
        revalidateCollectionChange,
        auditCollectionChange,
      ],
      afterDelete: [
        ...(collection.hooks?.afterDelete ?? []),
        revalidateCollectionDelete,
        auditCollectionDelete,
      ],
    },
  })),
  globals: (config.globals ?? []).map((global) => ({
    ...global,
    hooks: {
      ...global.hooks,
      afterChange: [
        ...(global.hooks?.afterChange ?? []),
        revalidateGlobalChange,
        auditGlobalChange,
      ],
    },
  })),
})
