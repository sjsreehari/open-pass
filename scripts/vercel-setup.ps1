# One-time Vercel setup for uplink-wrapped.vercel.app
#
#   .\scripts\vercel-setup.ps1 -AppId 123456 -InstallationId 7890123 -KeyFile C:\path\to\uplink-wrapped.private-key.pem
#
# Reads the signing seed from .env.local and the GitHub App key from the .pem
# file, and hands them straight to the Vercel CLI. Nothing is printed.

param(
  [Parameter(Mandatory = $true)][string]$AppId,
  [Parameter(Mandatory = $true)][string]$InstallationId,
  [Parameter(Mandatory = $true)][string]$KeyFile,
  [string]$Project = "uplink-wrapped"
)
$ErrorActionPreference = "Stop"
Set-Location (Join-Path $PSScriptRoot "..")

if (-not (Test-Path $KeyFile)) { throw "Can't find the key file: $KeyFile" }
$local = @{}
Get-Content .env.local | Where-Object { $_ -match '^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$' } | ForEach-Object {
  $local[$Matches[1]] = $Matches[2].Trim('"').Trim("'")
}
if (-not $local.UPSTREAM_SIGNING_SEED) { throw "UPSTREAM_SIGNING_SEED is missing from .env.local. Run npm run keygen first." }

Write-Host "Linking this folder to the Vercel project '$Project'..."
vercel link --yes --project $Project | Out-Null

$values = [ordered]@{
  GITHUB_APP_ID              = $AppId
  GITHUB_APP_INSTALLATION_ID = $InstallationId
  GITHUB_APP_PRIVATE_KEY     = (Get-Content -Raw $KeyFile).Trim()
  UPSTREAM_SIGNING_SEED      = $local.UPSTREAM_SIGNING_SEED
  UPSTREAM_KEY_ID            = $(if ($local.UPSTREAM_KEY_ID) { $local.UPSTREAM_KEY_ID } else { "key-1" })
  NEXT_PUBLIC_APP_URL        = "https://$Project.vercel.app"
}
foreach ($envName in "production", "preview") {
  foreach ($name in $values.Keys) {
    $values[$name] | vercel env add $name $envName --force | Out-Null
    Write-Host "  set $name ($envName)"
  }
}

Write-Host "Adding Upstash Redis for the live counter (follow the prompts)..."
vercel integration add upstash

Write-Host "Deploying to production..."
vercel deploy --prod
