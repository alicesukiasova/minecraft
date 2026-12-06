# Loads the game in headless Edge and fails on any script error.
# Usage: powershell -ExecutionPolicy Bypass -File tests\smoke.ps1
param([string]$Page = "$PSScriptRoot\..\voxelcraft-real.html")
$edge = @("${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe", "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe") | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $edge) { Write-Output "Edge not found"; exit 2 }
$tmp = Join-Path $env:TEMP ("vc-smoke-" + [guid]::NewGuid())
New-Item -ItemType Directory $tmp | Out-Null
$url = "file:///" + ((Resolve-Path $Page).Path -replace '\\', '/')
$p = Start-Process $edge -PassThru -WindowStyle Hidden -RedirectStandardOutput "$tmp\dom.html" -RedirectStandardError "$tmp\log.txt" `
  -ArgumentList "--headless=new", "--disable-gpu", "--user-data-dir=$tmp\prof", "--enable-logging=stderr", "--v=0", "--virtual-time-budget=5000", "--dump-dom", $url
if (-not $p.WaitForExit(30000)) { Stop-Process -Id $p.Id -Force -ErrorAction SilentlyContinue }
Start-Sleep -Milliseconds 500
$log = Get-Content "$tmp\log.txt" -Raw -Encoding UTF8
$bad = ($log -split "`n") | Where-Object { $_ -match 'Uncaught|SyntaxError|Failed to load resource|ERR_FILE_NOT_FOUND' }
Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
if ($bad) { $bad; Write-Output "SMOKE FAIL"; exit 1 }
if ($log -notmatch 'CONSOLE') { Write-Output "SMOKE WARN: no console output captured" }
Write-Output "SMOKE OK"; exit 0
