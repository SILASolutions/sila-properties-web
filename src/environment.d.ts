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
      // Azure (ADR-0011 in SILA Properties): `staging` keeps crawlers out; the platform sets
      // CONTAINER_APP_NAME in every container it runs.
      SITE_ENVIRONMENT?: 'staging' | 'production'
      CONTAINER_APP_NAME?: string
      AZURE_MEDIA_PUBLIC_URL?: string
    }
  }
}

export {}
