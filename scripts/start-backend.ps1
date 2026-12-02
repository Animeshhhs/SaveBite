# Starts the local database (if needed) and then the backend on port 8080.
# Uses the portable tools in %LOCALAPPDATA%\SaveBite-dev and the settings in backend\.env.
# Run from anywhere:  powershell -ExecutionPolicy Bypass -File scripts\start-backend.ps1

$ErrorActionPreference = "Stop"
$tools = Join-Path $env:LOCALAPPDATA "SaveBite-dev"
$backend = Join-Path (Split-Path $PSScriptRoot -Parent) "backend"
$envFile = Join-Path $backend ".env"

if (-not (Test-Path $envFile)) { throw "Missing $envFile. Copy .env.example to .env and fill it in." }

# Spring Boot does not read .env files itself
Get-Content $envFile | Where-Object { $_ -match '^\s*[A-Z_]+=' } | ForEach-Object {
    $name, $value = $_ -split '=', 2
    Set-Item "env:$($name.Trim())" $value.Trim()
}

$pg = Join-Path $tools "postgres\bin"
$data = Join-Path $tools "data"
& "$pg\pg_isready.exe" -q -h localhost -p 5432
if ($LASTEXITCODE -ne 0) {
    Write-Host "Starting the database..."
    Start-Process "$pg\pg_ctl.exe" -WindowStyle Hidden -ArgumentList "start", "-D", "`"$data`"", "-l", "`"$tools\postgres.log`""
    foreach ($i in 1..40) {
        Start-Sleep -Milliseconds 500
        & "$pg\pg_isready.exe" -q -h localhost -p 5432
        if ($LASTEXITCODE -eq 0) { break }
    }
    if ($LASTEXITCODE -ne 0) { throw "The database did not start. See $tools\postgres.log" }
}
Write-Host "Database is ready."

$env:JAVA_HOME = Join-Path $tools "jdk17"
$env:MAVEN_OPTS = "-Xmx256m"
Set-Location $backend
& "$tools\maven\bin\mvn.cmd" -q spring-boot:run "-Dspring-boot.run.jvmArguments=-Xmx384m"
exit $LASTEXITCODE
