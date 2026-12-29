$ErrorActionPreference = "Stop"

$repoRoot = Split-Path -Parent $PSScriptRoot
$logFile = Join-Path $PSScriptRoot "startup.log"
Start-Transcript -Path $logFile -Append | Out-Null

function Wait-Endpoint {
    param(
        [Parameter(Mandatory)][string] $Uri,
        [int] $TimeoutSeconds = 60
    )

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            $null = Invoke-WebRequest -Uri $Uri -TimeoutSec 3 -UseBasicParsing
            return $true
        }
        catch {
            Start-Sleep -Seconds 3
        }
    }
    return $false
}

function Docker-IsReady {
    try {
        $null = docker info 2>$null
        return $LASTEXITCODE -eq 0
    }
    catch {
        return $false
    }
}

try {
    Set-Location $repoRoot
    Write-Host "Starting Giva local services..."

    $dockerExeCandidates = @(
        "$env:LOCALAPPDATA\Programs\DockerDesktop\Docker Desktop.exe",
        "$env:LOCALAPPDATA\Programs\Docker\Docker Desktop.exe",
        "$env:LOCALAPPDATA\Docker\Docker Desktop.exe",
        "C:\Program Files\Docker\Docker\Docker Desktop.exe"
    )
    $dockerExe = $dockerExeCandidates | Where-Object { Test-Path $_ } | Select-Object -First 1
    if (-not $dockerExe) {
        throw "Docker Desktop is not installed or could not be found."
    }

    Write-Host "Starting Docker Desktop first..."
    $dockerProcess = Get-Process -Name "Docker Desktop" -ErrorAction SilentlyContinue
    if (-not $dockerProcess) {
        Start-Process -FilePath $dockerExe
    }

    $deadline = (Get-Date).AddSeconds(120)
    while ((Get-Date) -lt $deadline -and -not (Docker-IsReady)) {
        Start-Sleep -Seconds 5
    }
    if (-not (Docker-IsReady)) {
        throw "Docker did not become ready within 120 seconds."
    }

    $ollama = Get-Command ollama -ErrorAction SilentlyContinue
    if ($ollama -and -not (Wait-Endpoint "http://127.0.0.1:11434/api/tags" 5)) {
        Write-Host "Starting Ollama..."
        Start-Process -FilePath $ollama.Source -ArgumentList "serve"
        if (-not (Wait-Endpoint "http://127.0.0.1:11434/api/tags" 60)) {
            throw "Ollama did not become ready at http://127.0.0.1:11434."
        }
    }
    elseif (-not $ollama) {
        throw "Ollama is not installed or is not available on PATH."
    }

    $comfyExe = "C:\Program Files\Comfy Desktop\Comfy Desktop.exe"
    if (-not (Wait-Endpoint "http://127.0.0.1:8188/system_stats" 5)) {
        if (-not (Test-Path $comfyExe)) {
            throw "ComfyUI is not responding and Comfy Desktop was not found at '$comfyExe'."
        }
        Write-Host "Starting Comfy Desktop..."
        Start-Process -FilePath $comfyExe
        if (-not (Wait-Endpoint "http://127.0.0.1:8188/system_stats" 90)) {
            throw "ComfyUI did not become ready at http://127.0.0.1:8188."
        }
    }

    if (-not (Test-Path (Join-Path $repoRoot ".env"))) {
        throw "Missing .env. Copy .env.example to .env and set NGROK_AUTHTOKEN and NGROK_DOMAIN."
    }

    Write-Host "Starting Docker application and ngrok tunnel..."
    docker compose up -d --build
    docker compose --profile tunnel up -d ngrok
    if ($LASTEXITCODE -ne 0) {
        throw "Docker Compose failed to start Giva or ngrok."
    }

    if (-not (Wait-Endpoint "http://127.0.0.1:8000/api/v1/health" 90)) {
        throw "Giva backend did not become ready at http://127.0.0.1:8000."
    }

    Write-Host "Giva started successfully."
    Write-Host "Frontend: http://127.0.0.1:5173"
    Write-Host "Backend:  http://127.0.0.1:8000"
    Write-Host "ngrok: run 'docker compose logs ngrok' to read the public URL."
}
finally {
    Stop-Transcript | Out-Null
}
