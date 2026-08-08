$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host " Starting CampusConnect Full-Stack System " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Start Backend Microservices
Write-Host "`n[1/2] Starting Backend Microservices..." -ForegroundColor Yellow
& (Join-Path $root "Backend\start-all.ps1")

# 2. Check if Frontend node_modules exist
$frontendDir = Join-Path $root "Frontend"
if (-not (Test-Path (Join-Path $frontendDir "node_modules"))) {
    Write-Host "`nInstalling Frontend dependencies..." -ForegroundColor Yellow
    Start-Process -FilePath "npm.cmd" -ArgumentList @('install') -WorkingDirectory $frontendDir -Wait -NoNewWindow
}

# 3. Start Frontend in a new window
Write-Host "`n[2/2] Launching Frontend Development Server..." -ForegroundColor Yellow
Start-Process -FilePath "npm.cmd" -ArgumentList @('run', 'dev') -WorkingDirectory $frontendDir

Write-Host "`n=========================================" -ForegroundColor Green
Write-Host " CampusConnect is now running!" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
Write-Host " Frontend:         http://localhost:5173" -ForegroundColor White
Write-Host " API Gateway:      http://localhost:8080" -ForegroundColor White
Write-Host " Eureka Registry:  http://localhost:8761" -ForegroundColor White
Write-Host "`nDefault Test Logins:" -ForegroundColor Gray
Write-Host "  Admin:   admin    / password" -ForegroundColor Gray
Write-Host "  Faculty: faculty1 / password" -ForegroundColor Gray
Write-Host "  Student: student1 / password" -ForegroundColor Gray
Write-Host "=========================================`n" -ForegroundColor Green
