'use client'

import { FieldDescription } from '@payloadcms/ui'
import type { UIFieldClientComponent } from 'payload'

/** A block's description at the top of its form (fields/block-intro.ts), styled as Payload's. */
export const BlockIntro: UIFieldClientComponent = ({ field, path }) => {
  const description: unknown = field.admin?.custom?.description
  if (typeof description !== 'string') return null
  return <FieldDescription description={description} marginPlacement="bottom" path={path} />
}
