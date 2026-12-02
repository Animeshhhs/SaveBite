# Stops the local database started by start-backend.ps1. Your data is kept.
$tools = Join-Path $env:LOCALAPPDATA "SaveBite-dev"
& "$tools\postgres\bin\pg_ctl.exe" stop -D "$tools\data" -m fast
