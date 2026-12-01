import { registerHooks } from 'node:module'

import { config as loadEnv } from 'dotenv'
import type { Payload } from 'payload'

/**
 * Payload's local API inside a Playwright worker, for creating and removing test data in the
 * database the app under test uses.
 *
 * The config is loaded the way Payload's CLI loads it: through tsx, whose resolver accepts the
 * extensionless `next/*` imports that Node's own ESM resolver refuses, and with Lexical resolved
 * to its static entry points (its default Node entry points can stall under tsx). The env files
 * load first, because the config reads them as it loads.
 */
let instance: Promise<Payload> | undefined

const LEXICAL = /^(lexical|@lexical\/)/

export function localPayload(): Promise<Payload> {
  instance ??= (async () => {
    loadEnv({ path: ['.env.local', '.env'] })
    // The app under test owns the database schema; this process only reads and writes rows.
    process.env.PAYLOAD_DISABLE_PUSH = '1'
    registerHooks({
      resolve: (specifier, context, nextResolve) =>
        LEXICAL.test(specifier) &&
        !context.conditions.includes('development') &&
        !context.conditions.includes('production')
          ? nextResolve(specifier, {
              ...context,
              conditions: [...context.conditions, 'development'],
            })
          : nextResolve(specifier, context),
    })
    const { tsImport } = await import('tsx/esm/api')
    const { connect } = (await tsImport('./payload-instance.ts', import.meta.url)) as {
      connect: () => Promise<Payload>
    }
    return connect()
  })()
  return instance
}
