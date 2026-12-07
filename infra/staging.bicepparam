// core.bicep's settings for staging. scripts/azure/setup.mjs passes the secret ones through the
// environment, from .env.staging.local, so no value is ever written here or on a command line.
using './core.bicep'

param environmentName = 'staging'
param dbAdminPassword = readEnvironmentVariable('AZURE_PG_ADMIN_PASSWORD')
param secretOfficers = json(readEnvironmentVariable('AZURE_SECRET_OFFICERS', '[]'))
