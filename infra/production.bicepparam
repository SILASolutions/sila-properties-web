// core.bicep's settings for production. scripts/azure/setup.mjs passes the secret ones through the
// environment, from .env.production.local, so no value is ever written here or on a command line.
using './core.bicep'

param environmentName = 'production'
param dbAdminPassword = readEnvironmentVariable('AZURE_PG_ADMIN_PASSWORD')
param secretOfficers = json(readEnvironmentVariable('AZURE_SECRET_OFFICERS', '[]'))
