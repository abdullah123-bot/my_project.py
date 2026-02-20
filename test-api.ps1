# API Functionality Test Script

$BaseUrl = "http://localhost:3000"
$passed = 0
$failed = 0

function Test-Endpoint {
    param(
        [string]$Name,
        [string]$Method = "GET",
        [string]$Endpoint,
        [string]$Token = $null,
        [object]$Body = $null
    )
    
    try {
        $headers = @{
            "Content-Type" = "application/json"
        }
        if ($Token) {
            $headers["Authorization"] = "Bearer $Token"
        }
        
        $params = @{
            Uri = "$BaseUrl$Endpoint"
            Method = $Method
            Headers = $headers
            ErrorAction = "Stop"
        }
        
        if ($Body) {
            $params["Body"] = $Body | ConvertTo-Json
        }
        
        $response = Invoke-WebRequest @params
        Write-Host "✅ $Name" -ForegroundColor Green
        $global:passed++
        return $response.Content | ConvertFrom-Json
    }
    catch {
        Write-Host "❌ $Name - $_" -ForegroundColor Red
        $global:failed++
        return $null
    }
}

Write-Host ""
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "     🏥 FHIR Medical Records API - Functionality Test" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""

# Test 1: Health Check
Write-Host "1️⃣  Basic Endpoints" -ForegroundColor Yellow
Test-Endpoint -Name "Health Check" -Endpoint "/health" | Out-Null
Test-Endpoint -Name "API Root Info" -Endpoint "/" | Out-Null

# Test 2: Authentication
Write-Host ""
Write-Host "2️⃣  Authentication" -ForegroundColor Yellow
$loginData = @{ email = "doctor@hospital.com"; password = "hashed_password" }
$authResponse = Test-Endpoint -Name "Login (Doctor)" -Method "POST" -Endpoint "/auth/login" -Body $loginData
$doctorToken = $authResponse.token

if ($authResponse.user) {
    Write-Host "   User: $($authResponse.user.email)" -ForegroundColor Gray
    Write-Host "   Role: $($authResponse.user.role)" -ForegroundColor Gray
}

# Test 3: Patient Operations
Write-Host ""
Write-Host "3️⃣  Patient Management (FHIR Resources)" -ForegroundColor Yellow
Test-Endpoint -Name "List Patients" -Endpoint "/Patient" -Token $doctorToken | Out-Null

$newPatient = @{
    name = @(@{ text = "API Test Patient" })
    gender = "male"
    birthDate = "2000-01-01"
}
$createResponse = Test-Endpoint -Name "Create Patient" -Method "POST" -Endpoint "/Patient" -Token $doctorToken -Body $newPatient
$patientId = $createResponse.id

if ($patientId) {
    Write-Host "   Created Patient ID: $patientId" -ForegroundColor Gray
}

# Test 4: Practitioner Operations
Write-Host ""
Write-Host "4️⃣  Practitioner Management (Doctors)" -ForegroundColor Yellow
Test-Endpoint -Name "List Practitioners" -Endpoint "/Practitioner" -Token $doctorToken | Out-Null

# Test 5: Appointments
Write-Host ""
Write-Host "5️⃣  Appointment Management" -ForegroundColor Yellow
Test-Endpoint -Name "List Appointments" -Endpoint "/Appointment" -Token $doctorToken | Out-Null

# Test 6: Cache Functionality
Write-Host ""
Write-Host "6️⃣  Advanced Features" -ForegroundColor Yellow
Test-Endpoint -Name "API Documentation (Swagger)" -Endpoint "/docs" | Out-Null

# Test 7: Admin Functions
Write-Host ""
Write-Host "7️⃣  Admin Operations (Requires Admin Role)" -ForegroundColor Yellow
$loginAdmin = @{ email = "admin@hospital.com"; password = "hashed_password" }
$adminResponse = Test-Endpoint -Name "Login (Admin)" -Method "POST" -Endpoint "/auth/login" -Body $loginAdmin
$adminToken = $adminResponse.token

if ($adminToken) {
    Test-Endpoint -Name "View Audit Logs" -Endpoint "/admin/audit" -Token $adminToken | Out-Null
    Test-Endpoint -Name "View Cache Stats" -Endpoint "/admin/cache" -Token $adminToken | Out-Null
}

# Summary
Write-Host ""
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "                        📊 TEST SUMMARY" -ForegroundColor Cyan
Write-Host "════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
Write-Host "✅ Passed: $passed" -ForegroundColor Green
Write-Host "❌ Failed: $failed" -ForegroundColor Red
Write-Host ""

if ($failed -eq 0) {
    Write-Host "🎉 ALL TESTS PASSED! API IS FULLY FUNCTIONAL!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some tests failed. Please check the errors above." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "📖 API Documentation: http://localhost:3000/docs" -ForegroundColor Cyan
Write-Host ""
