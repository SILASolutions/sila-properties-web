#!/usr/bin/env node
/**
 * Sets up one SILA Properties environment on Azure (ADR-0011, docs/RUNBOOK.md "Azure"), from the
 * computer that holds its settings file. Safe to run again: every step updates in place.
 *
 *   node scripts/azure/setup.mjs staging [--pipeline-principal <object id>]
 *
 * 1. The resource group, in Central India.
 * 2. core.bicep: Key Vault, Postgres 17, Blob Storage, the registry, logs, the Container Apps
 *    environment and the web app's identity. It writes the database's and storage's settings to
 *    Key Vault itself.
 * 3. Every other setting from .env.<env>.local into Key Vault, tagged by who reads it:
 *    `app` (the site, and its build), `build` (the build only), `ops` (the seed pipeline only).
 *
 * Needs the Azure CLI, signed in (`az login`) to the subscription. No value is ever printed or put
 * on a command line: secrets reach Bicep through the environment and Key Vault through a file
 * that is deleted at once. The Postgres password is made on the first run and kept in the settings
 * file (AZURE_PG_ADMIN_PASSWORD).
 */
import { spawnSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import {
  appendFileSync,
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const LOCATION = 'centralindia'

// Which settings go to Key Vault, and who reads each (the rest of the file is ignored).
const SCOPES = {
  app: [
    'PAYLOAD_SECRET',
    'CRON_SECRET',
    'PREVIEW_SECRET',
    'NEXT_PUBLIC_SERVER_URL',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_WORKSPACE_DOMAIN',
    'SMTP_HOST',
    'SMTP_PORT',
    'SMTP_USER',
    'SMTP_PASS',
    'EMAIL_FROM',
    'EMAIL_FROM_NAME',
    'NEXT_PUBLIC_TURNSTILE_SITE_KEY',
    'TURNSTILE_SECRET_KEY',
    'SENTRY_DSN',
    'NEXT_PUBLIC_SENTRY_DSN',
    'NEXT_PUBLIC_SENTRY_ENVIRONMENT',
    'NEXT_PUBLIC_GA4_ID',
    'NEXT_PUBLIC_CLARITY_ID',
  ],
  build: ['SENTRY_ORG', 'SENTRY_PROJECT', 'SENTRY_AUTH_TOKEN'],
  ops: ['SEED_SUPER_ADMINS', 'ADMIN_EMAIL', 'ADMIN_PASSWORD'],
}

const fail = (message) => {
  console.error(`\n${message}`)
  process.exit(1)
}

const [environment, ...rest] = process.argv.slice(2)
if (environment !== 'staging' && environment !== 'production') {
  fail('Usage: node scripts/azure/setup.mjs staging|production [--pipeline-principal <object id>]')
}
const pipelineAt = rest.indexOf('--pipeline-principal')
const pipelinePrincipal = pipelineAt >= 0 ? rest[pipelineAt + 1] : undefined

const root = resolve(import.meta.dirname, '..', '..')
const settingsFile = join(root, `.env.${environment}.local`)
if (!existsSync(settingsFile)) fail(`${settingsFile} is missing.`)

/** The settings file's values (KEY=value lines; comments and blanks skipped). */
const readSettings = () =>
  Object.fromEntries(
    readFileSync(settingsFile, 'utf8')
      .split(/\r?\n/)
      .map((line) => /^([A-Z0-9_]+)=(.*)$/.exec(line))
      .filter(Boolean)
      .map(([, key, value]) => [key, value.trim()]),
  )

/** Runs the Azure CLI; returns its output. Arguments are names and paths, never values. */
function az(args, { json = false, env } = {}) {
  const windows = process.platform === 'win32'
  // On Windows `az` is a .cmd file, which Node runs only through the shell.
  const quoted = windows ? args.map((arg) => (/[\s"&|<>^()]/.test(arg) ? `"${arg}"` : arg)) : args
  const result = spawnSync('az', [...quoted, ...(json ? ['-o', 'json'] : ['-o', 'tsv'])], {
    encoding: 'utf8',
    shell: windows,
    env: { ...process.env, ...env },
    maxBuffer: 16 * 1024 * 1024,
  })
  if (result.status !== 0) {
    fail(`az ${args.slice(0, 3).join(' ')} failed:\n${(result.stderr || '').slice(0, 2000)}`)
  }
  return json ? JSON.parse(result.stdout || 'null') : result.stdout.trim()
}

const step = (text) => console.log(`\n▸ ${text}`)

// --- 0. The Postgres password, made once and kept in the settings file. ----------------------
let settings = readSettings()
if (!settings.AZURE_PG_ADMIN_PASSWORD) {
  appendFileSync(
    settingsFile,
    `\n# Azure Database for PostgreSQL's administrator password (made by scripts/azure/setup.mjs).\nAZURE_PG_ADMIN_PASSWORD=${randomBytes(24).toString('hex')}\n`,
  )
  settings = readSettings()
  console.log('Made the Postgres password and kept it in the settings file.')
}

// --- 1. The resource group. ------------------------------------------------------------------
const account = az(['account', 'show'], { json: true })
console.log(`Subscription: ${account.name}`)
const group = `rg-sila-properties-${environment}`
step(`Resource group ${group} (${LOCATION})`)
az([
  'group',
  'create',
  '--name',
  group,
  '--location',
  LOCATION,
  '--tags',
  'project=sila-properties-web',
  `environment=${environment}`,
])

// --- 2. core.bicep. ------------------------------------------------------------------------------
const me = az(['ad', 'signed-in-user', 'show', '--query', 'id'])
const officers = [{ principalId: me, principalType: 'User' }]
if (pipelinePrincipal)
  officers.push({ principalId: pipelinePrincipal, principalType: 'ServicePrincipal' })
step('Core infrastructure (core.bicep): this takes 5-10 minutes the first time')
const outputs = az(
  [
    'deployment',
    'group',
    'create',
    '--resource-group',
    group,
    '--name',
    'core',
    '--parameters',
    join(root, 'infra', `${environment}.bicepparam`),
    '--query',
    'properties.outputs',
  ],
  {
    json: true,
    env: {
      AZURE_PG_ADMIN_PASSWORD: settings.AZURE_PG_ADMIN_PASSWORD,
      AZURE_SECRET_OFFICERS: JSON.stringify(officers),
    },
  },
)
const out = Object.fromEntries(Object.entries(outputs).map(([key, { value }]) => [key, value]))
const vault = out.keyVaultName

// --- 3. The settings, into Key Vault. ------------------------------------------------------------
const prefix = environment.toUpperCase()
const values = {
  ...settings,
  // The site's address until it has its own domain: the app's address on Azure.
  NEXT_PUBLIC_SERVER_URL:
    settings.NEXT_PUBLIC_SERVER_URL ||
    `https://silap-${environment === 'production' ? 'prod' : 'stg'}-web.${out.defaultDomain}`,
  NEXT_PUBLIC_SENTRY_ENVIRONMENT: settings.NEXT_PUBLIC_SENTRY_ENVIRONMENT || environment,
  ADMIN_EMAIL: settings[`${prefix}_ADMIN_EMAIL`],
  ADMIN_PASSWORD: settings[`${prefix}_ADMIN_PASSWORD`],
}
step(`Settings into Key Vault ${vault}`)
const scratch = mkdtempSync(join(tmpdir(), 'silap-'))
try {
  for (const [scope, keys] of Object.entries(SCOPES)) {
    for (const key of keys) {
      const value = values[key]
      if (!value) continue
      if (value.includes("'") || value.includes('\n')) fail(`${key} holds a quote or a line break.`)
      const file = join(scratch, 'value')
      writeFileSync(file, value, { encoding: 'utf8', mode: 0o600 })
      const name = key.toLowerCase().replaceAll('_', '-')
      // Key Vault may take a minute to let a new officer in: retry a few times.
      for (let attempt = 1; ; attempt++) {
        const result = spawnSync(
          'az',
          [
            'keyvault',
            'secret',
            'set',
            '--vault-name',
            vault,
            '--name',
            name,
            '--file',
            file,
            '--encoding',
            'utf-8',
            '--tags',
            `scope=${scope}`,
            '-o',
            'none',
          ],
          { encoding: 'utf8', shell: process.platform === 'win32' },
        )
        if (result.status === 0) break
        if (attempt === 6) fail(`Writing ${name} failed:\n${(result.stderr || '').slice(0, 1000)}`)
        spawnSync(process.execPath, ['-e', 'setTimeout(()=>{},20000)'])
      }
      rmSync(file)
      console.log(`  ${name} (${scope})`)
    }
  }
} finally {
  rmSync(scratch, { recursive: true, force: true })
}

step('Done')
console.log(`  Key Vault:      ${vault}`)
console.log(`  Registry:       ${out.registryLoginServer}`)
console.log(`  Postgres:       ${out.postgresHost}`)
console.log(`  Storage:        ${out.storageAccountName}`)
console.log(`  Site address:   ${values.NEXT_PUBLIC_SERVER_URL}`)
console.log('\nNext: run the "deploy" pipeline (it builds and starts the site), then "seed".')
