#!/usr/bin/env powershell
# Complete API Operations and Authorization Test

param(
    [string]$BaseUrl = "http://localhost:3000"
)

$testResults = @{
    passed = 0
    failed = 0
}

function Test-Operation {
    param(
        [string]$TestName,
        [string]$Method = "GET",
        [string]$Endpoint,
        [string]$Token,
        [object]$Body,
        [int]$ExpectedStatus = 200,
        [string]$Role = ""
    )
    
    try {
        $headers = @{"Content-Type" = "application/json"}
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
            $params["Body"] = $Body | ConvertTo-Json -Depth 10
        }
        
        $response = Invoke-WebRequest @params
        
        if ($response.StatusCode -eq $ExpectedStatus) {
            Write-Host "[PASS] $TestName" -ForegroundColor Green
            $testResults.passed++
            return $response.Content | ConvertFrom-Json
        } else {
            Write-Host "[FAIL] $TestName (Expected $ExpectedStatus, got $($response.StatusCode))" -ForegroundColor Red
            $testResults.failed++
            return $null
        }
    }
    catch {
        if ($_.Exception.Response.StatusCode -eq $ExpectedStatus) {
            Write-Host "[PASS] $TestName (Status: $($_.Exception.Response.StatusCode))" -ForegroundColor Green
            $testResults.passed++
            return $null
        }
        Write-Host "[FAIL] $TestName - $($_.Exception.Message)" -ForegroundColor Red
        $testResults.failed++
        return $null
    }
}

Write-Host ""
Write-Host "========== FHIR API - Operations and Authorization Test ==========" -ForegroundColor Cyan
Write-Host ""

# STEP 1: Authentication
Write-Host "[1] AUTHENTICATION - Token Generation" -ForegroundColor Yellow
Write-Host ""

$doctorLogin = @{ email = "doctor@hospital.com"; password = "hashed_password" }
$doctorAuth = Test-Operation -TestName "Login as Doctor" -Method "POST" -Endpoint "/auth/login" -Body $doctorLogin -Role "doctor"
$doctorToken = $doctorAuth.token

$adminLogin = @{ email = "admin@hospital.com"; password = "hashed_password" }
$adminAuth = Test-Operation -TestName "Login as Admin" -Method "POST" -Endpoint "/auth/login" -Body $adminLogin -Role "admin"
$adminToken = $adminAuth.token

$patientLogin = @{ email = "patient@email.com"; password = "hashed_password" }
$patientAuth = Test-Operation -TestName "Login as Patient" -Method "POST" -Endpoint "/auth/login" -Body $patientLogin -Role "patient"
$patientToken = $patientAuth.token

# ====== STEP 2: OPERATIONS DOCUMENTATION ======
Write-Host ""
Write-Host "📍 STEP 2: API Operations Documentation" -ForegroundColor Yellow
Write-Host ""

Test-Operation -TestName "View All Operations" -Endpoint "/operations" | Out-Null

# ====== STEP 3: PATIENT CRUD OPERATIONS ======
Write-Host ""
Write-Host "📍 STEP 3: Patient CRUD Operations" -ForegroundColor Yellow
Write-Host ""

Write-Host "  CREATE:" -ForegroundColor Cyan
$newPatient = @{
    name = @(@{ text = "Authorized Test Patient" })
    gender = "female"
    birthDate = "1995-05-20"
}
$createdPatient = Test-Operation -TestName "Create Patient (Doctor)" -Method "POST" -Endpoint "/Patient" -Token $doctorToken -Body $newPatient -ExpectedStatus 201
$patientId = $createdPatient.id

Write-Host "  READ:" -ForegroundColor Cyan
Test-Operation -TestName "List Patients (Doctor)" -Endpoint "/Patient" -Token $doctorToken | Out-Null
Test-Operation -TestName "Get Patient by ID (Doctor)" -Endpoint "/Patient/$patientId" -Token $doctorToken | Out-Null
Test-Operation -TestName "List Patients (Admin)" -Endpoint "/Patient" -Token $adminToken | Out-Null

Write-Host "  UPDATE:" -ForegroundColor Cyan
$updatePatient = @{
    name = @(@{ text = "Updated Patient Name" })
}
Test-Operation -TestName "Update Patient (Doctor)" -Method "PATCH" -Endpoint "/Patient/$patientId" -Token $doctorToken -Body $updatePatient | Out-Null

Write-Host "  AUTHORIZATION CHECKS:" -ForegroundColor Cyan
Test-Operation -TestName "Deny Patient List without token" -Endpoint "/Patient" -ExpectedStatus 401 | Out-Null
Test-Operation -TestName "Deny Patient read with invalid token" -Endpoint "/Patient/$patientId" -Token "invalid_token" -ExpectedStatus 401 | Out-Null

# ====== STEP 4: PRACTITIONER OPERATIONS ======
Write-Host ""
Write-Host "📍 STEP 4: Practitioner (Doctor) Operations" -ForegroundColor Yellow
Write-Host ""

Write-Host "  CREATE:" -ForegroundColor Cyan
$newPractitioner = @{
    name = @(@{ text = "Dr. Test Physician" })
    telecom = @(@{ system = "email"; value = "test@hospital.com" })
}
$createdPractitioner = Test-Operation -TestName "Create Practitioner (Admin)" -Method "POST" -Endpoint "/Practitioner" -Token $adminToken -Body $newPractitioner -ExpectedStatus 201
$practitionerId = $createdPractitioner.id

Write-Host "  READ:" -ForegroundColor Cyan
Test-Operation -TestName "List Practitioners (Doctor)" -Endpoint "/Practitioner" -Token $doctorToken | Out-Null
if ($practitionerId) {
    Test-Operation -TestName "Get Practitioner by ID (Doctor)" -Endpoint "/Practitioner/$practitionerId" -Token $doctorToken | Out-Null
}

# ====== STEP 5: APPOINTMENT OPERATIONS ======
Write-Host ""
Write-Host "📍 STEP 5: Appointment Operations" -ForegroundColor Yellow
Write-Host ""

Write-Host "  CREATE:" -ForegroundColor Cyan
$newAppointment = @{
    status = "proposed"
    start = (Get-Date).AddDays(1).ToString("o")
    end = (Get-Date).AddDays(1).AddHours(1).ToString("o")
}
$createdAppointment = Test-Operation -TestName "Create Appointment (Doctor)" -Method "POST" -Endpoint "/Appointment" -Token $doctorToken -Body $newAppointment -ExpectedStatus 201

Write-Host "  READ:" -ForegroundColor Cyan
Test-Operation -TestName "List Appointments (Doctor)" -Endpoint "/Appointment" -Token $doctorToken | Out-Null
Test-Operation -TestName "List Appointments (Admin)" -Endpoint "/Appointment" -Token $adminToken | Out-Null

# ====== STEP 6: ADMIN OPERATIONS ======
Write-Host ""
Write-Host "📍 STEP 6: Admin Operations" -ForegroundColor Yellow
Write-Host ""

Write-Host "  VIEW AUDIT LOGS:" -ForegroundColor Cyan
Test-Operation -TestName "View Audit Logs (Admin)" -Endpoint "/admin/audit" -Token $adminToken | Out-Null
Test-Operation -TestName "Deny Audit Access (Doctor)" -Endpoint "/admin/audit" -Token $doctorToken -ExpectedStatus 403 | Out-Null
Test-Operation -TestName "Deny Audit Access without token" -Endpoint "/admin/audit" -ExpectedStatus 401 | Out-Null

Write-Host "  VIEW CACHE STATS:" -ForegroundColor Cyan
Test-Operation -TestName "View Cache Stats (Admin)" -Endpoint "/admin/cache" -Token $adminToken | Out-Null
Test-Operation -TestName "Deny Cache Access (Doctor)" -Endpoint "/admin/cache" -Token $doctorToken -ExpectedStatus 403 | Out-Null

# ====== STEP 7: ROLE-BASED ACCESS CONTROL ======
Write-Host ""
Write-Host "📍 STEP 7: Role-Based Access Control (RBAC)" -ForegroundColor Yellow
Write-Host ""

Write-Host "  DOCTOR PERMISSIONS:" -ForegroundColor Cyan
Test-Operation -TestName "Doctor can read patients" -Endpoint "/Patient" -Token $doctorToken | Out-Null
Test-Operation -TestName "Doctor can create patients" -Method "POST" -Endpoint "/Patient" -Token $doctorToken -Body $newPatient -ExpectedStatus 201 | Out-Null

Write-Host "  ADMIN PERMISSIONS:" -ForegroundColor Cyan
Test-Operation -TestName "Admin can read patients" -Endpoint "/Patient" -Token $adminToken | Out-Null
Test-Operation -TestName "Admin can view audit logs" -Endpoint "/admin/audit" -Token $adminToken | Out-Null
Test-Operation -TestName "Admin can view cache stats" -Endpoint "/admin/cache" -Token $adminToken | Out-Null

Write-Host "  PATIENT PERMISSIONS:" -ForegroundColor Cyan
Test-Operation -TestName "Patient can read (limited)" -Endpoint "/Patient" -Token $patientToken -ExpectedStatus 200 | Out-Null
Test-Operation -TestName "Patient denied audit access" -Endpoint "/admin/audit" -Token $patientToken -ExpectedStatus 403 | Out-Null

# ====== STEP 8: AUTHORIZATION ERRORS ======
Write-Host ""
Write-Host "📍 STEP 8: Authorization Error Handling" -ForegroundColor Yellow
Write-Host ""

Write-Host "  INVALID TOKENS:" -ForegroundColor Cyan
Test-Operation -TestName "Reject invalid token" -Endpoint "/Patient" -Token "invalid.token.here" -ExpectedStatus 401 | Out-Null
Test-Operation -TestName "Reject expired-format token" -Endpoint "/Patient" -Token "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired.signature" -ExpectedStatus 401 | Out-Null

Write-Host "  MISSING TOKENS:" -ForegroundColor Cyan
Test-Operation -TestName "Reject missing Authorization header" -Endpoint "/Patient" -ExpectedStatus 401 | Out-Null

# ====== SUMMARY ======
Write-Host ""
Write-Host "╔════════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                      📊 TEST SUMMARY                           ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

$totalTests = $testResults.passed + $testResults.failed
$passPercentage = if ($totalTests -gt 0) { [math]::Round(($testResults.passed / $totalTests) * 100, 2) } else { 0 }

Write-Host "Total Tests: $totalTests" -ForegroundColor Gray
Write-Host "✅ Passed: $($testResults.passed)" -ForegroundColor Green
Write-Host "❌ Failed: $($testResults.failed)" -ForegroundColor Red
Write-Host "📈 Success Rate: $passPercentage%" -ForegroundColor Cyan
Write-Host ""

if ($testResults.failed -eq 0) {
    Write-Host "🎉 ALL TESTS PASSED! API IS FULLY FUNCTIONAL WITH PROPER AUTHORIZATION!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some tests failed. Review the results above." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host "📖 API Documentation:  http://localhost:3000/docs" -ForegroundColor Cyan
Write-Host "📋 Operations List:    http://localhost:3000/operations" -ForegroundColor Cyan
Write-Host "═══════════════════════════════════════════════════════════════" -ForegroundColor Cyan
Write-Host ""
