$ports = @(8761, 8080, 8081, 8082, 8083, 8084)
$stoppedAny = $false

foreach ($port in $ports) {
    try {
        $conns = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
        if ($conns) {
            $pids = $conns | ForEach-Object { $_.OwningProcess } | Select-Object -Unique
            foreach ($pId in $pids) {
                if ($pId -gt 0) {
                    $p = Get-Process -Id $pId -ErrorAction SilentlyContinue
                    if ($p) {
                        Write-Host "Stopping process $($p.ProcessName) (PID $pId) listening on port $port..."
                        Stop-Process -Id $pId -Force -ErrorAction SilentlyContinue
                        $stoppedAny = $true
                    }
                }
            }
        }
    } catch {}
}

# Also ensure any lingering Java process launched from this folder is terminated
try {
    $javas = Get-CimInstance Win32_Process -Filter "Name = 'java.exe'" -ErrorAction SilentlyContinue
    foreach ($j in $javas) {
        if ($j.CommandLine -match "service-registry|auth-service|academic-service|assignment-service|notice-service|api-gateway") {
            Write-Host "Stopping CampusConnect Java process PID $($j.ProcessId)..."
            Stop-Process -Id $j.ProcessId -Force -ErrorAction SilentlyContinue
            $stoppedAny = $true
        }
    }
} catch {}

if (-not $stoppedAny) {
    Write-Host 'No CampusConnect backend services were running.'
} else {
    Write-Host 'All CampusConnect backend services stopped.'
}
