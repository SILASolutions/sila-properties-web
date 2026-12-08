import type { CollectionConfig, GlobalConfig } from 'payload'

import {
  emitPublished,
  guardGlobalPublish,
  guardPublish,
  keepEditorsToDrafts,
  keepEditorsToGlobalDrafts,
  notifyGlobalReview,
  notifyReview,
  reviewFields,
} from '../hooks/workflow'

type ReviewOptions = {
  /** Autosave for live preview (pages). */
  autosave?: boolean
  /** Scheduled publishing (pages, insights). */
  schedule?: boolean
}

/**
 * Drafts, versions (50 per document) and the review workflow for a content collection: the
 * review fields, the publish guard, review notifications and the content.published event.
 */
export function withReview(
  config: CollectionConfig,
  options: ReviewOptions = {},
): CollectionConfig {
  return {
    ...config,
    admin: {
      ...config.admin,
      components: {
        ...config.admin?.components,
        edit: {
          ...config.admin?.components?.edit,
          beforeDocumentControls: [
            ...(config.admin?.components?.edit?.beforeDocumentControls ?? []),
            '/payload/admin-components/SubmitForReview#SubmitForReview',
            ...(options.schedule ? ['/payload/admin-components/ScheduleHint#ScheduleHint'] : []),
          ],
        },
      },
    },
    fields: [...config.fields, ...reviewFields],
    hooks: {
      ...config.hooks,
      beforeOperation: [...(config.hooks?.beforeOperation ?? []), keepEditorsToDrafts],
      beforeChange: [...(config.hooks?.beforeChange ?? []), guardPublish],
      afterChange: [...(config.hooks?.afterChange ?? []), notifyReview, emitPublished],
    },
    versions: {
      drafts: {
        // Every 2 seconds of quiet, not every 100 ms: each autosave writes the whole page with all
        // its sections and refreshes the preview, which froze a small database while editing.
        autosave: options.autosave ? { interval: 2000 } : false,
        schedulePublish: options.schedule ?? false,
      },
      maxPerDoc: 50,
    },
  }
}

/** Drafts, the publish guard and the review workflow for a global edited by content roles. */
export function withGlobalReview(config: GlobalConfig): GlobalConfig {
  return {
    ...config,
    admin: {
      ...config.admin,
      components: {
        ...config.admin?.components,
        elements: {
          ...config.admin?.components?.elements,
          beforeDocumentControls: [
            ...(config.admin?.components?.elements?.beforeDocumentControls ?? []),
            '/payload/admin-components/SubmitForReview#SubmitForReview',
          ],
        },
      },
    },
    fields: [...config.fields, ...reviewFields],
    hooks: {
      ...config.hooks,
      beforeOperation: [...(config.hooks?.beforeOperation ?? []), keepEditorsToGlobalDrafts],
      beforeChange: [...(config.hooks?.beforeChange ?? []), guardGlobalPublish],
      afterChange: [...(config.hooks?.afterChange ?? []), notifyGlobalReview],
    },
    versions: { drafts: true, max: 50 },
  }
}
