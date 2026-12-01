import { config } from 'dotenv'

// Integration tests run outside Next.js, so load the same files Next.js would (.env.local first).
// Variables already set (for example in CI) are never overwritten.
config({ path: ['.env.local', '.env'] })
