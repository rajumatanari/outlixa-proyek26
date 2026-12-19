@echo off
rem BUKA-STRONEX.bat - dobel-klik: nyalakan semua layanan bila belum,
rem lalu buka browser ke halaman login Stronex.
cd /d "%~dp0"
echo Stronex: menyiapkan layanan (MySQL + Web + Go)...
powershell -NoProfile -ExecutionPolicy Bypass -File run-system.ps1 start
echo.
echo Menunggu web siap lalu membuka browser...
powershell -NoProfile -ExecutionPolicy Bypass -Command "$batas=(Get-Date).AddSeconds(40); while((Get-Date) -lt $batas){ try { $r = Invoke-WebRequest -Uri 'http://localhost:3000/login' -UseBasicParsing -TimeoutSec 3; if ($r.StatusCode -eq 200) { break } } catch { Start-Sleep -Milliseconds 700 } }; Start-Process 'http://localhost:3000/login'"
echo.
echo Stronex terbuka di browser Anda: http://localhost:3000/login
echo Jendela ini boleh ditekan Enter dan ditutup - aplikasi tetap jalan.
pause
