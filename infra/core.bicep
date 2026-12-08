// SILA Properties on Azure (ADR-0011): everything one environment (staging or production) needs
// besides the web app itself, which app.bicep deploys on every release. Made once, and again
// after a change here, by scripts/azure/setup.mjs (docs/RUNBOOK.md):
//
//   az deployment group create -g <group> -f infra/core.bicep -p infra/<env>.bicepparam
//
// The region is Central India (Pune), Azure's nearest full region to Mumbai.

targetScope = 'resourceGroup'

@allowed(['staging', 'production'])
param environmentName string

param location string = resourceGroup().location

@description('The Postgres administrator password (from .env.<env>.local; written to Key Vault only as part of DATABASE_URL).')
@secure()
param dbAdminPassword string

@description('Who may read and write Key Vault secrets: the people and pipelines that deploy.')
param secretOfficers array = []

@description('Days of point-in-time restore for Postgres (7-35).')
@minValue(7)
@maxValue(35)
param backupRetentionDays int = environmentName == 'production' ? 35 : 7

var prefix = 'silap-${environmentName == 'production' ? 'prod' : 'stg'}'
// Globally unique, lower case and digits only (storage accounts and registries).
var unique = toLower(substring('silap${environmentName == 'production' ? 'prod' : 'stg'}${uniqueString(resourceGroup().id)}', 0, 21))
var tags = { project: 'sila-properties-web', environment: environmentName }

// --- Identity: the web app's, for pulling its image and reading its settings. ------------------

resource identity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: '${prefix}-web-id'
  location: location
  tags: tags
}

// --- Logs ---------------------------------------------------------------------------------------

resource logs 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: '${prefix}-logs'
  location: location
  tags: tags
  properties: {
    sku: { name: 'PerGB2018' }
    retentionInDays: 30
  }
}

// --- Key Vault: every setting of the site, secret or not (one source; ADR-0011). ---------------

resource vault 'Microsoft.KeyVault/vaults@2023-07-01' = {
  name: '${prefix}-kv-${substring(uniqueString(resourceGroup().id), 0, 6)}'
  location: location
  tags: tags
  properties: {
    tenantId: subscription().tenantId
    sku: { family: 'A', name: 'standard' }
    enableRbacAuthorization: true
    enableSoftDelete: true
    softDeleteRetentionInDays: 30
    enablePurgeProtection: environmentName == 'production' ? true : null
    publicNetworkAccess: 'Enabled'
  }
}

var keyVaultSecretsUser = '4633458b-17de-408a-b874-0445c86b69e6'
var keyVaultSecretsOfficer = 'b86a8fe4-44ce-4948-aee5-eccb2c155cd7'
var acrPull = '7f951dda-4ed3-4680-a7ca-43fe172d538d'

resource appReadsSecrets 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(vault.id, identity.id, keyVaultSecretsUser)
  scope: vault
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', keyVaultSecretsUser)
  }
}

resource officers 'Microsoft.Authorization/roleAssignments@2022-04-01' = [
  for officer in secretOfficers: {
    name: guid(vault.id, officer.principalId, keyVaultSecretsOfficer)
    scope: vault
    properties: {
      principalId: officer.principalId
      principalType: officer.principalType
      roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', keyVaultSecretsOfficer)
    }
  }
]

// --- Postgres 17: Payload's database, in its `payload` schema (the first migration makes it). --

resource postgres 'Microsoft.DBforPostgreSQL/flexibleServers@2024-08-01' = {
  name: '${prefix}-pg'
  location: location
  tags: tags
  sku: {
    name: 'Standard_B1ms'
    tier: 'Burstable'
  }
  properties: {
    version: '17'
    administratorLogin: 'silapadmin'
    administratorLoginPassword: dbAdminPassword
    storage: { storageSizeGB: 32, autoGrow: 'Enabled' }
    backup: { backupRetentionDays: backupRetentionDays, geoRedundantBackup: 'Disabled' }
    highAvailability: { mode: 'Disabled' }
    // Public endpoint, TLS only, reachable from Azure's own addresses (the web app, the pipeline's
    // agents). Private networking is an open item before launch (ADR-0011).
    network: { publicNetworkAccess: 'Enabled' }
    authConfig: { activeDirectoryAuth: 'Disabled', passwordAuth: 'Enabled' }
  }
}

resource database 'Microsoft.DBforPostgreSQL/flexibleServers/databases@2024-08-01' = {
  parent: postgres
  name: 'sila_properties'
  properties: { charset: 'UTF8', collation: 'en_US.utf8' }
}

resource allowAzure 'Microsoft.DBforPostgreSQL/flexibleServers/firewallRules@2024-08-01' = {
  parent: postgres
  name: 'AllowAllAzureServicesAndResourcesWithinAzureIps'
  properties: { startIpAddress: '0.0.0.0', endIpAddress: '0.0.0.0' }
}

resource databaseUrl 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = {
  parent: vault
  name: 'database-url'
  tags: { scope: 'app' }
  properties: {
    value: 'postgresql://silapadmin:${uriComponent(dbAdminPassword)}@${postgres.properties.fullyQualifiedDomainName}:5432/${database.name}?sslmode=require'
  }
}

// --- Blob Storage: photos (public read of each file) and private files (CVs: never public). ---

resource storage 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: unique
  location: location
  tags: tags
  kind: 'StorageV2'
  sku: { name: environmentName == 'production' ? 'Standard_ZRS' : 'Standard_LRS' }
  properties: {
    accessTier: 'Hot'
    allowBlobPublicAccess: true // the media container only; private stays "None"
    allowSharedKeyAccess: true // Payload's adapter signs in with the account's key
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }
}

// Backups for files: deleted or overwritten files can be brought back for 30 days.
resource blobs 'Microsoft.Storage/storageAccounts/blobServices@2023-05-01' = {
  parent: storage
  name: 'default'
  properties: {
    isVersioningEnabled: true
    deleteRetentionPolicy: { enabled: true, days: 30 }
    containerDeleteRetentionPolicy: { enabled: true, days: 30 }
  }
}

resource mediaContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: blobs
  name: 'media'
  properties: { publicAccess: 'Blob' }
}

resource privateContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: blobs
  name: 'private'
  properties: { publicAccess: 'None' }
}

var storageSettings = {
  'azure-storage-connection-string': 'DefaultEndpointsProtocol=https;AccountName=${storage.name};AccountKey=${storage.listKeys().keys[0].value};EndpointSuffix=${environment().suffixes.storage}'
  'azure-storage-account-url': storage.properties.primaryEndpoints.blob
  'azure-media-container': mediaContainer.name
  'azure-private-container': privateContainer.name
  'azure-media-public-url': '${storage.properties.primaryEndpoints.blob}${mediaContainer.name}'
}

resource storageSecrets 'Microsoft.KeyVault/vaults/secrets@2023-07-01' = [
  for setting in items(storageSettings): {
    parent: vault
    name: setting.key
    tags: { scope: 'app' }
    properties: { value: setting.value }
  }
]

// --- Container registry: the site's images, one per release and environment. ---------------

resource registry 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: unique
  location: location
  tags: tags
  sku: { name: 'Basic' }
  properties: { adminUserEnabled: false }
}

resource appPullsImages 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(registry.id, identity.id, acrPull)
  scope: registry
  properties: {
    principalId: identity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: subscriptionResourceId('Microsoft.Authorization/roleDefinitions', acrPull)
  }
}

// --- Container Apps environment ---------------------------------------------------------------

resource appEnvironment 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: '${prefix}-env'
  location: location
  tags: tags
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logs.properties.customerId
        sharedKey: logs.listKeys().primarySharedKey
      }
    }
  }
}

output appEnvironmentId string = appEnvironment.id
output identityId string = identity.id
output keyVaultName string = vault.name
output keyVaultUri string = vault.properties.vaultUri
output registryName string = registry.name
output registryLoginServer string = registry.properties.loginServer
output storageAccountName string = storage.name
output postgresHost string = postgres.properties.fullyQualifiedDomainName
output defaultDomain string = appEnvironment.properties.defaultDomain
