param(
    [switch]$CheckOnly
)

$ErrorActionPreference = 'Stop'
$backendRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$java = (Get-Command java.exe -ErrorAction Stop).Source

$services = @(
    @{ Name = 'service-registry'; EurekaName = $null; Port = 8761; Jar = Join-Path $backendRoot 'service-registry\target\service-registry-1.0.0.jar' },
    @{ Name = 'auth-service'; EurekaName = 'AUTH-SERVICE'; Port = 8081; Jar = Join-Path $backendRoot 'auth-service\target\auth-service-1.0.0.jar' },
    @{ Name = 'academic-service'; EurekaName = 'ACADEMIC-SERVICE'; Port = 8082; Jar = Join-Path $backendRoot 'academic-service\target\academic-service-1.0.0.jar' },
    @{ Name = 'assignment-service'; EurekaName = 'ASSIGNMENT-SERVICE'; Port = 8083; Jar = Join-Path $backendRoot 'assignment-service\target\assignment-service-1.0.0.jar' },
    @{ Name = 'notice-service'; EurekaName = 'NOTICE-SERVICE'; Port = 8084; Jar = Join-Path $backendRoot 'notice-service\target\notice-service-1.0.0.jar' },
    @{ Name = 'api-gateway'; EurekaName = 'API-GATEWAY'; Port = 8080; Jar = Join-Path $backendRoot 'api-gateway\target\api-gateway-1.0.0.jar' }
)

function Test-Port {
    param([int]$Port)

    $client = [System.Net.Sockets.TcpClient]::new()
    try {
        $task = $client.ConnectAsync('127.0.0.1', $Port)
        if (-not $task.Wait(500)) { return $false }
        return $client.Connected
    } catch {
        return $false
    } finally {
        $client.Dispose()
    }
}

function Wait-ForPort {
    param([int]$Port, [string]$Name, [int]$TimeoutSeconds = 90)

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        if (Test-Port $Port) {
            Write-Host "$Name is listening on port $Port."
            return
        }
        Start-Sleep -Seconds 2
    }
    throw "$Name did not start on port $Port within $TimeoutSeconds seconds."
}

function Wait-ForGatewayRoute {
    param([int]$TimeoutSeconds = 90)

    $deadline = (Get-Date).AddSeconds($TimeoutSeconds)
    while ((Get-Date) -lt $deadline) {
        try {
            # GET is intentionally used against the POST-only login route. A 405
            # proves that Gateway has discovered and reached Auth Service; 502/503
            # means the Gateway's Eureka cache is still warming up.
            $response = Invoke-WebRequest -Uri 'http://127.0.0.1:8080/api/auth/login' -Method Get -UseBasicParsing -ErrorAction Stop
            if ($response.StatusCode -ne 502 -and $response.StatusCode -ne 503) { return }
        } catch {
            $status = if ($_.Exception.Response) { [int]$_.Exception.Response.StatusCode } else { 0 }
            if ($status -ne 502 -and $status -ne 503 -and $status -ne 0) { return }
        }
        Start-Sleep -Seconds 2
    }
    throw 'The API Gateway did not become ready to route requests within 90 seconds.'
}

foreach ($service in $services) {
    if (-not (Test-Path -LiteralPath $service.Jar)) {
        throw "Missing packaged service: $($service.Jar). Build the backend first."
    }
}

if ($CheckOnly) {
    foreach ($service in $services) {
        $state = if (Test-Port $service.Port) { 'running' } else { 'stopped' }
        Write-Host "$($service.Name): $state (port $($service.Port))"
    }
    exit 0
}

$busy = @($services | Where-Object { Test-Port $_.Port })
if ($busy.Count -gt 0) {
    $ports = ($busy | ForEach-Object { "$($_.Name):$($_.Port)" }) -join ', '
    throw "These CampusConnect ports are already in use: $ports. Stop the existing services before starting them again."
}

$logDir = Join-Path $backendRoot 'run-logs'
if (-not (Test-Path $logDir)) {
    New-Item -ItemType Directory -Path $logDir -Force | Out-Null
}

$jvmArgs = @('-Xms64m', '-Xmx192m', '-XX:TieredStopAtLevel=1')

function Start-JavaService {
    param([hashtable]$Service, [string]$StdOut, [string]$StdErr)

    $command = "start `"`" /b `"$java`" $($jvmArgs -join ' ') -jar `"$($Service.Jar)`" 1>`"$StdOut`" 2>`"$StdErr`""
    try {
        Start-Process -FilePath $env:ComSpec -ArgumentList @('/c', $command) -WorkingDirectory $backendRoot -WindowStyle Hidden -ErrorAction Stop | Out-Null
    } catch {
        throw "Unable to start $($Service.Name): $($_.Exception.Message)"
    }
}

$registry = $services | Where-Object { $_.Name -eq 'service-registry' }
$regOut = Join-Path $logDir "$($registry.Name).out.log"
$regErr = Join-Path $logDir "$($registry.Name).err.log"
Start-JavaService -Service $registry -StdOut $regOut -StdErr $regErr
Wait-ForPort $registry.Port $registry.Name

$bizServices = $services | Where-Object { $_.Name -ne 'service-registry' -and $_.Name -ne 'api-gateway' }
foreach ($service in $bizServices) {
    $sOut = Join-Path $logDir "$($service.Name).out.log"
    $sErr = Join-Path $logDir "$($service.Name).err.log"
    Start-JavaService -Service $service -StdOut $sOut -StdErr $sErr
}

foreach ($service in $bizServices) {
    Wait-ForPort $service.Port $service.Name
}

$requiredRegistrations = @('AUTH-SERVICE', 'ACADEMIC-SERVICE', 'ASSIGNMENT-SERVICE', 'NOTICE-SERVICE')
$registered = @()
$eurekaDeadline = (Get-Date).AddSeconds(90)
while ((Get-Date) -lt $eurekaDeadline) {
    try {
        $eurekaXml = (Invoke-WebRequest -Uri 'http://127.0.0.1:8761/eureka/apps' -UseBasicParsing).Content
        $registered = @($requiredRegistrations | Where-Object { $eurekaXml -match "<name>$_</name>" })
        if ($registered.Count -eq $requiredRegistrations.Count) { break }
    } catch {
        # The registry may still be warming up.
    }
    Start-Sleep -Seconds 2
}

if ($registered.Count -ne $requiredRegistrations.Count) {
    throw 'The business services did not all register with Eureka within 90 seconds.'
}

$gateway = $services | Where-Object { $_.Name -eq 'api-gateway' }
$gwOut = Join-Path $logDir "$($gateway.Name).out.log"
$gwErr = Join-Path $logDir "$($gateway.Name).err.log"
Start-JavaService -Service $gateway -StdOut $gwOut -StdErr $gwErr
Wait-ForPort $gateway.Port $gateway.Name

# The gateway only needs to be listening here. Eureka registration has already
# completed above, and the client-side login smoke test verifies end-to-end
# routing without keeping this launcher process alive.
Write-Host 'API Gateway is listening; Eureka registrations are ready.'

Write-Host 'CampusConnect backend started successfully.'
Write-Host 'Gateway: http://localhost:8080'
