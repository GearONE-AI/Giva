param(
    [switch] $Uninstall
)

$ErrorActionPreference = "Stop"

$startScript = Join-Path $PSScriptRoot "start-local.ps1"
$startupFolder = [Environment]::GetFolderPath("Startup")
$shortcutPath = Join-Path $startupFolder "Giva Local Services.lnk"

if ($Uninstall) {
    if (Test-Path $shortcutPath) {
        Remove-Item -LiteralPath $shortcutPath -Force
    }
    Write-Host "Removed startup shortcut."
    exit 0
}

if (-not (Test-Path $startScript)) {
    throw "Startup script not found: $startScript"
}

$powershellExe = (Get-Process -Id $PID).Path
$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $powershellExe
$shortcut.Arguments = "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$startScript`""
$shortcut.WorkingDirectory = Split-Path -Parent $PSScriptRoot
$shortcut.Description = "Start Giva, Ollama, ComfyUI, and ngrok"
$shortcut.Save()

Start-Process -FilePath $powershellExe -ArgumentList "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$startScript`""

Write-Host "Installed startup shortcut at '$shortcutPath'."
Write-Host "Remove it with: powershell -ExecutionPolicy Bypass -File `"$PSCommandPath`" -Uninstall"
