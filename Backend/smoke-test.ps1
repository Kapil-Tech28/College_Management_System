$ErrorActionPreference = 'Stop'

function Test-UserLogin {
    param([string]$Username, [string]$Password, [string]$ExpectedRole)

    $body = @{ username = $Username; password = $Password } | ConvertTo-Json
    $res = Invoke-RestMethod 'http://localhost:8080/api/auth/login' -Method Post -ContentType 'application/json' -Body $body
    if (-not $res.token) {
        throw "Failed to receive token for user $Username"
    }
    if ($ExpectedRole -and $res.role -ne $ExpectedRole) {
        throw "Expected role $ExpectedRole for user $Username, but got $($res.role)"
    }
    Write-Host " [PASS] Login successful for: $Username (Role: $($res.role))" -ForegroundColor Green
    return $res.token
}

Write-Host "Running comprehensive CampusConnect smoke tests..." -ForegroundColor Cyan

# 1. Admin Login
$adminToken = Test-UserLogin 'admin' 'password' 'ROLE_ADMIN'

# 2. Faculty Login
$facToken = Test-UserLogin 'faculty1' 'password' 'ROLE_FACULTY'

# 3. Student Login
$stuToken = Test-UserLogin 'student1' 'password' 'ROLE_STUDENT'

# 4. Verify Gateway API endpoints
Write-Host "`nTesting API routes through API Gateway..." -ForegroundColor Cyan

$adminHeaders = @{ Authorization = "Bearer $adminToken" }
$facHeaders = @{ Authorization = "Bearer $facToken" }
$stuHeaders = @{ Authorization = "Bearer $stuToken" }

$users = Invoke-RestMethod 'http://localhost:8080/api/auth/users' -Headers $adminHeaders
if ($users.Count -lt 3) { throw "Expected at least three seeded users, found $($users.Count)" }
Write-Host " [PASS] User list API returned $($users.Count) users" -ForegroundColor Green

$notices = Invoke-RestMethod 'http://localhost:8080/api/notices' -Headers $adminHeaders
Write-Host " [PASS] Notices API returned $($notices.Count) notices" -ForegroundColor Green

$subjects = Invoke-RestMethod 'http://localhost:8080/api/academic/subjects' -Headers $facHeaders
Write-Host " [PASS] Academic subjects API returned $($subjects.Count) subjects" -ForegroundColor Green

$null = Invoke-WebRequest 'http://localhost:8080/api/assignments/1/submissions/status' -Headers $stuHeaders -UseBasicParsing
Write-Host " [PASS] Assignment submissions status API responded" -ForegroundColor Green

Write-Host "`nCampusConnect smoke test passed successfully." -ForegroundColor Green
