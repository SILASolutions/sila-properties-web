import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [tsconfigPaths(), react()],
  test: {
    server: {
      deps: {
        // payload-oauth2 ships ESM with extensionless imports, which Node's own loader refuses;
        // Vite resolves them when it processes the package (ADR-0031).
        inline: ['payload-oauth2'],
      },
    },
    projects: [
      {
        // `pnpm test`: fast unit and component tests next to the code. No database needed.
        extends: true,
        test: {
          name: 'unit',
          environment: 'jsdom',
          include: ['src/**/*.test.{ts,tsx}'],
        },
      },
      {
        // `pnpm test:int`: Payload's local API against a real Postgres (Docker locally).
        extends: true,
        test: {
          name: 'int',
          environment: 'node',
          include: ['tests/int/**/*.int.spec.ts'],
          setupFiles: ['./vitest.setup.ts'],
          testTimeout: 60_000,
          hookTimeout: 120_000,
          // The files share one database (the seed rewrites what the others read), and each
          // starts Payload, which pushes the schema in development: two pushes at once collide.
          fileParallelism: false,
        },
      },
    ],
  },
})
