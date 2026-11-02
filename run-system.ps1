# run-system.ps1 — Jalankan/hentikan Outlixa (website Next.js + backend_go) dari satu menu.
# Eksekusi: powershell -NoProfile -ExecutionPolicy Bypass -File .\run-system.ps1 [start|stop|status]
# Tanpa argumen = menu interaktif.

param(
    [string]$Aksi = ""
)

$Root   = Split-Path -Parent $MyInvocation.MyCommand.Path
$Run    = Join-Path $Root '.run'
$WebDir = Join-Path $Root 'website'
$GoDir  = Join-Path $Root 'backend_go'
if (-not (Test-Path $Run)) { New-Item -ItemType Directory -Path $Run | Out-Null }

$Svcs = @(
    @{ Nama = 'WEBSITE (Next.js)'; Port = 3000; Dir = $WebDir; PidFile = "$Run\web.pid"; Log = "$Run\web.log";
       Cmd = 'bun.exe'; Args = @('run', 'dev');
       EnvFile = "$WebDir\.env.development"; EnvKeys = @('PORT', 'BACKEND_URL') },
    @{ Nama = 'BACKEND  (Go)';     Port = 8080; Dir = $GoDir;  PidFile = "$Run\go.pid";  Log = "$Run\go.log";
       Cmd = 'go.exe';  Args = @('run', './cmd/server');
       EnvFile = "$GoDir\.env"; EnvKeys = @('DATABASE_URL', 'JWT_SECRET', 'PORT', 'COOKIE_SECURE', 'CRON_SECRET') }
)

# Port efektif: nilai PORT di env file layanan (jika ada), selain itu default atas.
function Get-PortSvc($s) {
    $p = (Get-EnvMap $s.EnvFile)['PORT']
    if ($p -match '^\d+$') { return [int]$p }
    return [int]$s.Port
}

function Get-EnvMap([string]$file) {
    $map = @{}
    if (Test-Path $file) {
        foreach ($line in Get-Content $file) {
            if ($line -match '^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$') {
                $val = $Matches[2].Trim().Trim('"')
                if ($val -ne '' -and $Matches[1] -notmatch '^NEXT_PUBLIC') { $map[$Matches[1]] = $val }
            }
        }
    }
    return $map
}

function Test-Alive($s) {
    $pidline = (Get-Content $s.PidFile -ErrorAction SilentlyContinue | Select-Object -First 1)
    if ($pidline -match '^\d+$') {
        $proc = Get-Process -Id ([int]$pidline) -ErrorAction SilentlyContinue
        if ($proc) { return [int]$pidline }
    }
    return $null
}

function Get-TreeProcs([int]$id) {
    $procs = @(Get-Process -Id $id -ErrorAction SilentlyContinue | Where-Object { $_ })
    foreach ($child in (Get-CimInstance Win32_Process -Filter "ParentProcessId=$id" -ErrorAction SilentlyContinue)) {
        $procs += @(Get-TreeProcs ([int]$child.ProcessId))
    }
    return @($procs | Where-Object { $_ })
}

function Get-PidFile {
    param($s)
    return (Test-Alive $s)
}

function Show-Status($s) {
    $portSvc = Get-PortSvc $s
    $pidline = Get-PidFile $s
    if ($pidline) {
        $tree  = Get-TreeProcs $pidline
        $ramMb = ($tree | Measure-Object -Property WorkingSet64 -Sum).Sum / 1MB
        $uptime = (Get-Date) - $tree[0].StartTime
        $listen = Get-NetTCPConnection -LocalPort $portSvc -State Listen -ErrorAction SilentlyContinue
        $portInfo = $(if ($listen) { "listen" } else { "- (port kosong)" })
        Write-Host ("  [AKTIF] {0,-20} PID {1,-7} up {2,3}m{3,2}s  RAM {4,7:N1} MB  :{5} {6}" -f `
            $s.Nama, $pidline, [int]$uptime.TotalMinutes, $uptime.Seconds, $ramMb, $portSvc, $portInfo)
    } else {
        Write-Host ("  [MATI ] {0,-20}" -f $s.Nama) -NoNewline
        $listen = Get-NetTCPConnection -LocalPort $portSvc -State Listen -ErrorAction SilentlyContinue
        if ($listen) {
            $p = Get-Process -Id ($listen | Select-Object -First 1 -ExpandProperty OwningProcess) -ErrorAction SilentlyContinue
            if ($p) {
                $ram = [Math]::Round($p.WorkingSet64 / 1MB, 1)
                Write-Host ":$($portSvc) TERISI proses lain (PID $($p.Id), RAM $ram MB)"
            } else {
                Write-Host ":$($portSvc) TERISI (proses tak dikenal)"
            }
        } else {
            Write-Host ":$($portSvc) bebas"
        }
    }
}

function Start-Svc($s) {
    if (Get-PidFile $s) { Write-Host "  $($s.Nama): sudah jalan (skip)"; return }
    $envmap = Get-EnvMap $s.EnvFile
    foreach ($k in $s.EnvKeys) {
        if ($envmap[$k]) { Set-Item -Path "Env:$k" -Value $envmap[$k] }
    }
    $p = Start-Process -FilePath $s.Cmd -ArgumentList $s.Args -WorkingDirectory $s.Dir `
        -RedirectStandardOutput $s.Log -RedirectStandardError ($s.Log + '.err') `
        -WindowStyle Hidden -PassThru
    Set-Content -Path $s.PidFile -Value $p.Id
    Write-Host "  $($s.Nama): dinyalakan (PID $($p.Id)). Log: $($s.Log); kalau mati madya cek log .err"
}

function Stop-Svc($s) {
    $pidline = Get-PidFile $s
    if (-not $pidline) { Write-Host "  $($s.Nama): memang mati"; Remove-Item $s.PidFile -ErrorAction SilentlyContinue; return }
    cmd /c "taskkill /T /F /PID $pidline" | Out-Null
    Remove-Item $s.PidFile -ErrorAction SilentlyContinue
    Write-Host "  $($s.Nama): dimatikan (PID $pidline)"
}

function Show-All {
    Write-Host ''
    Write-Host "Status $(Get-Date -Format 'HH:mm:ss') - RAM = total pohon proses (main + anak):"
    foreach ($s in $Svcs) { Show-Status $s }
    Write-Host ''
}

switch ($Aksi.ToLower()) {
    'start'  { foreach ($s in $Svcs) { Start-Svc $s }; Show-All }
    'stop'   { foreach ($s in $Svcs) { Stop-Svc $s } }
    'status' { Show-All }
    '' {
        while ($true) {
            Show-All
            Write-Host "  1) Mulai semua    2) Hentikan semua    3) Refresh status"
            Write-Host "  4) Mulai Web saja 5) Mulai Go saja    6) Hentikan Web   7) Hentikan Go   0) Keluar"
            $pilih = Read-Host "Pilih"
            switch ($pilih.Trim()) {
                '1' { foreach ($s in $Svcs) { Start-Svc $s } }
                '2' { foreach ($s in $Svcs) { Stop-Svc $s } }
                '3' { }
                '4' { Start-Svc $Svcs[0] }
                '5' { Start-Svc $Svcs[1] }
                '6' { Stop-Svc $Svcs[0] }
                '7' { Stop-Svc $Svcs[1] }
                '0' { break }
                default { Write-Host "  Pilihan tidak dikenal: '$pilih'" }
            }
            if ($pilih.Trim() -eq '0') { break }
        }
        Write-Host 'Sampai jumpa. ( Layanan tetap jalan di latar bila tidak dihentikan )'
    }
    'help'   { Write-Host 'Argumen: start | stop | status | (kosong = menu)' }
    default  { Write-Host "Argumen '$Aksi' tidak dikenal. Pakai: start | stop | status" }
}
