#!/usr/bin/env bash
# An environment's settings from Key Vault, for a pipeline job (ADR-0011):
#
#   scripts/azure/settings.sh <staging|production> <scopes, e.g. app,build> <file>
#
# Writes each secret tagged with one of the scopes as KEY='value' (database-url becomes
# DATABASE_URL) to <file>, readable by its owner only; the job deletes it at the end. Masks every
# value in the pipeline's log. Also sets the job's variables for core.bicep's outputs, and writes
# the names of the app's own secrets to <file>.names.json for app.bicep.
set -euo pipefail

environment="$1"
scopes=",$2,"
file="$3"
group="rg-sila-properties-${environment}"

outputs=$(az deployment group show --resource-group "$group" --name core --query properties.outputs -o json)
output() { jq -r --arg key "$1" '.[$key].value' <<< "$outputs"; }
vault=$(output keyVaultName)
for pair in REGISTRY_NAME:registryName REGISTRY_SERVER:registryLoginServer \
  APP_ENVIRONMENT_ID:appEnvironmentId IDENTITY_ID:identityId KEY_VAULT_URI:keyVaultUri \
  KEY_VAULT_NAME:keyVaultName; do
  echo "##vso[task.setvariable variable=${pair%%:*}]$(output "${pair#*:}")"
done

umask 077
: > "$file"
app_names=()
while IFS=$'\t' read -r name scope; do
  [[ "$scopes" == *",$scope,"* ]] || continue
  value=$(az keyvault secret show --vault-name "$vault" --name "$name" --query value -o tsv)
  echo "##vso[task.setsecret]$value"
  if [[ "$value" == *"'"* ]]; then echo "$name holds a quote, which the settings file can't."; exit 1; fi
  key=$(tr 'a-z-' 'A-Z_' <<< "$name")
  printf "%s='%s'\n" "$key" "$value" >> "$file"
  [[ "$scope" == app ]] && app_names+=("$name")
done < <(az keyvault secret list --vault-name "$vault" --query "[?tags.scope].[name, tags.scope]" -o tsv)

printf '%s\n' "${app_names[@]}" | jq -R . | jq -s . > "$file.names.json"
echo "##vso[task.setvariable variable=APP_SECRET_NAMES]@$file.names.json"
echo "Settings: $(wc -l < "$file") from Key Vault ${vault} (${2})."
