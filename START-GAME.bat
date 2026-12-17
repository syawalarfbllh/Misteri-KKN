@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js belum ditemukan. Pasang Node.js 18 atau lebih baru.
  pause
  exit /b 1
)
echo Buka http://127.0.0.1:3000/ di browser. Biarkan jendela ini terbuka.
node scripts\serve.mjs
pause
