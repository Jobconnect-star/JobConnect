@echo off
setlocal
cd /d "%~dp0"

:menu
cls
echo ================================
echo       MENU JOBCONNECT
echo ================================
echo 1. Jalankan website
echo 2. Buka website
echo 3. Matikan website
echo 4. Keluar dari menu
echo.
choice /c 1234 /n /m "Pilih menu [1-4]: "
if errorlevel 4 goto end
if errorlevel 3 goto stop
if errorlevel 2 goto open
if errorlevel 1 goto start
goto menu

:start
tasklist /v /fi "WINDOWTITLE eq JobConnect Server" /fo csv /nh | findstr /i /c:"JobConnect Server" >nul
if not errorlevel 1 (
  echo Jendela server JobConnect sudah terbuka.
  pause
  goto menu
)
where node >nul 2>&1
if errorlevel 1 (
  echo Node.js belum tersedia. Pasang Node.js 18 atau lebih baru.
  pause
  goto menu
)
start "JobConnect Server" /D "%~dp0" cmd /k "node server.js"
echo Server dibuka di jendela JobConnect Server.
echo Tunggu pesan JobConnect berjalan sebelum membuka website.
pause
goto menu

:open
start "" "http://127.0.0.1:4178"
goto menu

:stop
taskkill /FI "WINDOWTITLE eq JobConnect Server" /T /F >nul 2>&1
if errorlevel 1 (
  echo Jendela server JobConnect tidak ditemukan.
) else (
  echo Server JobConnect dihentikan.
)
pause
goto menu

:end
endlocal
exit /b
