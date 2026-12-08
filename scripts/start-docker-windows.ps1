# Starts Docker Desktop on a Windows PC where it crashes with
#   "listening on unix://...: remove ...: The file cannot be accessed by the system."
# On this PC, Windows cannot delete the socket files Docker leaves behind, and
# Docker refuses to start while they exist. This script moves those folders
# aside (Docker creates fresh ones), then starts Docker and waits for it.
#
# Run in PowerShell:   powershell -ExecutionPolicy Bypass -File scripts\start-docker-windows.ps1

$ErrorActionPreference = "Continue"
Write-Host "Stopping Docker Desktop..."
Get-Process -Name "Docker Desktop", "com.docker.backend", "com.docker.build", "docker", "docker-ai" -ErrorAction SilentlyContinue |
    Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 3
wsl --shutdown 2>$null

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$folders = @("$env:LOCALAPPDATA\Docker\run", "$env:LOCALAPPDATA\docker-secrets-engine")
foreach ($dir in $folders) {
    if (-not (Test-Path -LiteralPath $dir)) { continue }
    $stuck = Get-ChildItem -LiteralPath $dir -Force -ErrorAction SilentlyContinue | Where-Object { $_.Attributes -match "ReparsePoint" }
    if ($stuck) {
        $leaf = (Split-Path $dir -Leaf) + ".stale-$stamp"
        Rename-Item -LiteralPath $dir -NewName $leaf
        Write-Host "Moved aside: $dir  ->  $leaf"
    }
}

Write-Host "Starting Docker Desktop..."
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
for ($i = 1; $i -le 40; $i++) {
    Start-Sleep -Seconds 5
    $version = docker info --format "{{.ServerVersion}}" 2>$null
    if ($LASTEXITCODE -eq 0 -and $version) {
        Write-Host "Docker engine running (version $version) after about $($i * 5) s."
        exit 0
    }
}
Write-Host "Docker did not start within 200 s. Its last error:"
Select-String -Path "$env:LOCALAPPDATA\Docker\log\host\com.docker.backend.exe.log" -Pattern "backend crashed" |
    Select-Object -Last 1 | ForEach-Object { $_.Line }
exit 1
