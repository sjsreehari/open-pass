# One-time Vercel setup for the production site
#
#   .\scripts\vercel-setup.ps1 -AppId 123456 -InstallationId 7890123 -KeyFile C:\path\to\app.private-key.pem
#
# Reads the signing seed from .env.local and the GitHub App key from the .pem
# file, and hands them straight to the Vercel CLI. Nothing is printed.

param(
  [Parameter(Mandatory = $true)][string]$AppId,
  [Parameter(Mandatory = $true)][string]$InstallationId,
  [Parameter(Mandatory = $true)][string]$KeyFile,
  [string]$Project = "hallmark",
  [string]$Url = "https://hallmark-rose.vercel.app",
  [switch]$SkipUpstash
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
  NEXT_PUBLIC_APP_URL        = $Url
}
# the live counter's store, if Upstash is already connected somewhere and pulled into .env.local
foreach ($k in "KV_REST_API_URL", "KV_REST_API_TOKEN") { if ($local[$k]) { $values[$k] = $local[$k] } }
foreach ($name in $values.Keys) {
  $values[$name] | vercel env add $name --environment production --force | Out-Null
  Write-Host "  set $name"
}

if (-not $SkipUpstash -and -not $values.Contains("KV_REST_API_URL")) {
  Write-Host "Adding Upstash Redis for the live counter (follow the prompts)..."
  vercel integration add upstash
}

Write-Host "Done. Push to main (or run: vercel deploy --prod) to put it live."
