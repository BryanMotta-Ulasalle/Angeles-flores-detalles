@echo off
setlocal
cd /d "%~dp0..\.."
where node >nul 2>nul
if errorlevel 1 (
  echo Necesitas Node.js instalado para abrir esta herramienta.
  pause
  exit /b 1
)
if not exist node_modules\qrcode\package.json (
  echo Faltan las dependencias del proyecto. Pide a Bryan que ejecute npm ci.
  pause
  exit /b 1
)
echo Abriendo QR de audio de Angeles. Conserva esta ventana abierta mientras lo uses.
call npm run qr:dev -- --open
if errorlevel 1 (
  echo No se pudo iniciar. Si ya esta abierto, entra a http://127.0.0.1:5174
  pause
)
