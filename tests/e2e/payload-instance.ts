import config from '@payload-config'
import { getPayload } from 'payload'

/** Loaded through tsx by ./payload.ts, so the config and Payload share one module graph. */
export const connect = () => getPayload({ config })
