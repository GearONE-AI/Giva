$ErrorActionPreference = "Stop"

$health = Invoke-RestMethod "http://127.0.0.1:8000/api/v1/health"
$health | ConvertTo-Json -Depth 5

if ($health.services.ollama -ne "available") {
    throw "Ollama is not available through FastAPI."
}

$models = Invoke-RestMethod "http://127.0.0.1:8000/api/v1/models"
$ollamaModel = $models.data |
    Where-Object { $_.engine -eq "ollama" } |
    Select-Object -First 1 -ExpandProperty name

if (-not $ollamaModel) {
    throw "No Ollama model is available through FastAPI."
}

$body = @{
    model = $ollamaModel
    messages = @(
        @{
            role = "user"
            content = "Reply with OK"
        }
    )
    stream = $false
} | ConvertTo-Json -Depth 5

$response = Invoke-RestMethod `
    -Uri "http://127.0.0.1:8000/api/v1/chat/completions" `
    -Method Post `
    -ContentType "application/json" `
    -Body $body `
    -TimeoutSec 90

$response | ConvertTo-Json -Depth 5
