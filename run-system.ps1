# run-system.ps1 — Jalankan/hentikan Stronex (website Next.js + backend_go) dari satu menu.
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
       EnvFile = "$GoDir\.env"; EnvKeys = @('DATABASE_URL', 'JWT_SECRET', 'PORT', 'COOKIE_SECURE', 'CRON_SECRET', 'ALLOWED_ORIGINS', 'TRUSTED_PROXIES', 'UPLOAD_PATH', 'MAX_UPLOAD_SIZE', 'TRIAL_DAYS') }
)

# MySQL (XAMPP) — disematkan supaya tidak perlu buka XAMPP Control Panel manual.
# start otomatis menyalakan MySQL bila port 3306 belum listen; stop tidak mematikan MySQL.
$MariaExe  = 'C:\Users\user\.local\opt\mariadb\bin\mariadbd.exe'
$MariaData = 'C:\Users\user\.local\opt\mariadb-data'
$MySqlBat  = 'C:\xampp\mysql_start.bat'
$MySqlPort = 3306
$MySqlWait = 40  # detik maksimum menunggu MySQL listen

function Test-DbUp {
    return [bool](Get-NetTCPConnection -LocalPort $MySqlPort -State Listen -ErrorAction SilentlyContinue)
}

function Ensure-MySql {
    if (Test-DbUp) { Write-Host "  MYSQL   (MySQL): sudah jalan (:$MySqlPort listen)"; return }
    if ((Test-Path $MariaExe) -and (Test-Path $MariaData)) {
        Write-Host "  MYSQL   (MariaDB): port :$MySqlPort bebas - menyalakan MariaDB lokal (data asli)..."
        Start-Process -FilePath $MariaExe -ArgumentList "--datadir=$MariaData","--port=$MySqlPort","--standalone","--console" -WindowStyle Hidden
    } elseif (Test-Path $MySqlBat) {
        Write-Host "  MYSQL   (MySQL): port :$MySqlPort bebas - menyalakan XAMPP MySQL..."
        Start-Process -FilePath $MySqlBat -WindowStyle Hidden
    } else {
        Write-Host "  MYSQL   (MySQL): MariaDB lokal & XAMPP tidak ditemukan - lewati (DB di mesin lain?)"
        return
    }
    $batas = (Get-Date).AddSeconds($MySqlWait)
    while ((Get-Date) -lt $batas) {
        Start-Sleep -Milliseconds 800
        if (Test-DbUp) { Write-Host "  MYSQL   (MySQL): siap (:$MySqlPort listen)"; return }
    }
    Write-Host "  MYSQL   (MySQL): PERINGATAN - $MySqlWait s belum listen :$MySqlPort. Cek log MariaDB/XAMPP."
}

function Show-DbLine {
    if (Test-DbUp) {
        $listen = Get-NetTCPConnection -LocalPort $MySqlPort -State Listen -ErrorAction SilentlyContinue
        $p = $null
        if ($listen) { $p = Get-Process -Id ($listen | Select-Object -First 1 -ExpandProperty OwningProcess) -ErrorAction SilentlyContinue }
        $ram = $(if ($p) { [Math]::Round($p.WorkingSet64 / 1MB, 1) } else { 0 })
        Write-Host ("  [AKTIF] {0,-20} PID {1,-7}                    RAM {2,7:N1} MB  :{3} listen" -f 'MYSQL   (DB)', $(if ($p) { $p.Id } else { '-' }), $ram, $MySqlPort)
    } else {
        Write-Host ("  [MATI ] {0,-20}       :{1} bebas - 'run-system start' akan menyalakan otomatis" -f 'MYSQL   (DB)', $MySqlPort)
    }
}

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

function Build-Web {
    Write-Host "  BUILD  (Next.js): bun run build di $WebDir ..."
    $env:BACKEND_URL = (Get-EnvMap $WebDir\.env.development)['BACKEND_URL']
    & bun.exe --cwd $WebDir run build 2>&1 | ForEach-Object { Write-Host "    $_" }
    if ($LASTEXITCODE -eq 0) { Write-Host "  BUILD  (Next.js): SELESAI" } else { Write-Host "  BUILD  (Next.js): GAGAL (exit $LASTEXITCODE)" }
}

function Build-Go {
    Write-Host "  BUILD  (Go): go build ./cmd/server di $GoDir ..."
    Push-Location $GoDir
    try {
        $out = "$Run\backend_go.exe"
        go.exe build -o $out ./cmd/server 2>&1 | ForEach-Object { Write-Host "    $_" }
        if ($LASTEXITCODE -eq 0) { Write-Host "  BUILD  (Go): SELESAI -> $out" } else { Write-Host "  BUILD  (Go): GAGAL (exit $LASTEXITCODE)" }
    } finally { Pop-Location }
}

function Build-All { Build-Web; Build-Go }

function Monitor-Log($s) {
    $log = $s.Log; $err = $s.Log + '.err'
    $running = [bool](Get-PidFile $s)
    $portSvc = Get-PortSvc $s
    Write-Host ''
    Write-Host "MONITOR $($s.Nama)  :$portSvc  $(if ($running) { '(AKTIF)' } else { '(Mati)' })"
    Write-Host "  log: $log   err: $err"
    Write-Host "  (Ctrl+C untuk kembali ke menu)"
    Write-Host ('-' * 60)
    $files = @($log) + $(if (Test-Path $err) { $err })
    if (-not (Test-Path $log)) { Write-Host "  (log belum ada - jalankan layanan dulu)"; return }
    Get-Content -Wait -Path $files -Tail 40 -ErrorAction SilentlyContinue
    Write-Host ''
    Write-Host "  (kembali ke menu)"
}

function Monitor-Web { Monitor-Log $Svcs[0] }
function Monitor-Go  { Monitor-Log $Svcs[1] }

function Show-All {
    Write-Host ''
    Write-Host "Status $(Get-Date -Format 'HH:mm:ss') - RAM = total pohon proses (main + anak):"
    Show-DbLine
    foreach ($s in $Svcs) { Show-Status $s }
    Write-Host ''
}

switch ($Aksi.ToLower()) {
    'start'     { Ensure-MySql; foreach ($s in $Svcs) { Start-Svc $s }; Show-All }
    'stop'      { foreach ($s in $Svcs) { Stop-Svc $s }; Write-Host "  (MYSQL dibiarkan jalan - matikan manual lewat XAMPP Control Panel bila perlu)" }
    'status'    { Show-All }
    'build-web' { Build-Web }
    'build-go'  { Build-Go }
    'build-all' { Build-All }
    'monitor-web' { Monitor-Web }
    'monitor-go'  { Monitor-Go }
    ''          {
        while ($true) {
            Show-All
            Write-Host "  1) Mulai semua    2) Hentikan semua    3) Refresh status"
            Write-Host "  4) Mulai Web saja 5) Mulai Go saja    6) Hentikan Web   7) Hentikan Go"
            Write-Host "  8) Build Web (Next.js)  9) Build Go   a) Build semua"
            Write-Host "  b) Monitor Web   c) Monitor Go   0) Keluar"
            $pilih = Read-Host "Pilih"
            switch ($pilih.Trim()) {
                '1' { Ensure-MySql; foreach ($s in $Svcs) { Start-Svc $s } }
                '2' { foreach ($s in $Svcs) { Stop-Svc $s } }
                '3' { }
                '4' { Start-Svc $Svcs[0] }
                '5' { Start-Svc $Svcs[1] }
                '6' { Stop-Svc $Svcs[0] }
                '7' { Stop-Svc $Svcs[1] }
                '8' { Build-Web }
                '9' { Build-Go }
                'a' { Build-All }
                'b' { Monitor-Web }
                'c' { Monitor-Go }
                '0' { break }
                default { Write-Host "  Pilihan tidak dikenal: '$pilih'" }
            }
            if ($pilih.Trim() -eq '0') { break }
        }
        Write-Host 'Sampai jumpa. ( Layanan tetap jalan di latar bila tidak dihentikan )'
    }
    'help'   { Write-Host 'Argumen: start | stop | status | build-web | build-go | build-all | monitor-web | monitor-go | (kosong = menu)' }
    default  { Write-Host "Argumen '$Aksi' tidak dikenal. Pakai: start | stop | status | build-web | build-go | build-all | monitor-web | monitor-go" }
}
