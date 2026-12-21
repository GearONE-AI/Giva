$ErrorActionPreference = "Stop"

Set-Location (Split-Path -Parent $PSScriptRoot)

Write-Host "Starting Giva services..."
docker compose up -d --build

Write-Host "Starting Cloudflare tunnel for FastAPI only..."
$cloudflared = Get-Command cloudflared -ErrorAction SilentlyContinue

if (-not $cloudflared) {
    $candidate = "C:\Program Files (x86)\cloudflared\cloudflared.exe"
    if (Test-Path $candidate) {
        $cloudflared = $candidate
    }
}

if (-not $cloudflared) {
    throw "cloudflared is not installed. Install it with: winget install --id Cloudflare.cloudflared"
}

if ($cloudflared -is [System.Management.Automation.ApplicationInfo]) {
    $cloudflared = $cloudflared.Source
}

& $cloudflared tunnel --url http://localhost:8000
