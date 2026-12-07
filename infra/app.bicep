// The SILA Properties web app on Azure Container Apps (ADR-0011), deployed by the pipeline on
// every release with that release's image (azure-pipelines/deploy.yml). core.bicep makes the
// rest. Each deploy is a new revision; the previous image is a revision away (docs/RUNBOOK.md).

targetScope = 'resourceGroup'

@allowed(['staging', 'production'])
param environmentName string

param location string = resourceGroup().location

@description('The image to run, e.g. <registry>.azurecr.io/sila-properties-web:<commit>-staging.')
param image string

@description('core.bicep outputs.')
param appEnvironmentId string
param identityId string
param keyVaultUri string
param registryLoginServer string

@description('The Key Vault secrets the app reads (those tagged scope=app), each as the variable of the same name in upper case with underscores: database-url becomes DATABASE_URL.')
param secretNames array

var prefix = 'silap-${environmentName == 'production' ? 'prod' : 'stg'}'
// Staging is small; production has room for the admin and the image optimiser (sharp) at once.
var size = environmentName == 'production' ? { cpu: json('1.0'), memory: '2Gi' } : { cpu: json('0.5'), memory: '1Gi' }
var tags = { project: 'sila-properties-web', environment: environmentName }

resource web 'Microsoft.App/containerApps@2024-03-01' = {
  name: '${prefix}-web'
  location: location
  tags: tags
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: { '${identityId}': {} }
  }
  properties: {
    managedEnvironmentId: appEnvironmentId
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 3000
        transport: 'auto'
        allowInsecure: false
      }
      registries: [{ server: registryLoginServer, identity: identityId }]
      secrets: [
        for name in secretNames: {
          name: name
          keyVaultUrl: '${keyVaultUri}secrets/${name}'
          identity: identityId
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'web'
          image: image
          resources: size
          env: concat(
            [for name in secretNames: { name: toUpper(replace(name, '-', '_')), secretRef: name }],
            [
              { name: 'SITE_ENVIRONMENT', value: environmentName }
              { name: 'NODE_OPTIONS', value: '--no-deprecation' }
            ]
          )
          probes: [
            {
              type: 'Startup'
              httpGet: { path: '/api/health', port: 3000 }
              initialDelaySeconds: 5
              periodSeconds: 5
              failureThreshold: 30
            }
            {
              type: 'Liveness'
              httpGet: { path: '/api/health', port: 3000 }
              periodSeconds: 30
              failureThreshold: 3
            }
            {
              type: 'Readiness'
              httpGet: { path: '/api/health', port: 3000 }
              periodSeconds: 10
              failureThreshold: 3
            }
          ]
        }
      ]
      // One copy, always on: Next.js keeps its page cache in the server's memory and disk, so a
      // second copy would miss the first one's cache refreshes (ADR-0011). It also runs the jobs
      // queue every minute (local-cron.ts).
      scale: { minReplicas: 1, maxReplicas: 1 }
    }
  }
}

output fqdn string = web.properties.configuration.ingress.fqdn
output latestRevision string = web.properties.latestRevisionName
