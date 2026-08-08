$root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Stopping CampusConnect Full-Stack System..." -ForegroundColor Yellow

# 1. Stop backend services
& (Join-Path $root "Backend\stop-all.ps1")

# 2. Stop frontend (port 5173)
try {
    $feConns = Get-NetTCPConnection -LocalPort 5173 -ErrorAction SilentlyContinue
    if ($feConns) {
        foreach ($c in $feConns) {
            $p = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
            if ($p) {
                Write-Host "Stopping Frontend process $($p.ProcessName) (PID $($p.Id))..."
                Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue
            }
        }
    }
} catch {}

Write-Host "CampusConnect stopped successfully." -ForegroundColor Green
