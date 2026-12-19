@echo off
rem Peluncur meni sistem Stronex (Next.js + Go) via PowerShell
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run-system.ps1" %*
pause
