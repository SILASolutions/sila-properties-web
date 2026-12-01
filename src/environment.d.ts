// Every variable is optional here; src/lib/env.ts validates them where they're used.
// The full list, with explanations, is in .env.example.
declare global {
  namespace NodeJS {
    interface ProcessEnv {
      DATABASE_URL?: string
      PAYLOAD_SECRET?: string
      NEXT_PUBLIC_SERVER_URL?: string
      VERCEL_PROJECT_PRODUCTION_URL?: string
      PREVIEW_SECRET?: string
      CRON_SECRET?: string
      SENTRY_DSN?: string
      NEXT_PUBLIC_SENTRY_DSN?: string
    }
  }
}

export {}
