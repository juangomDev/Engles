@echo off
chcp 65001 >nul
cd /d "%~dp0"

echo ==================================================
echo   Estudio de Ingles - Tu hora diaria (Local)
echo ==================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] No se encontro Node.js en este equipo.
  echo Instala Node.js LTS desde https://nodejs.org y vuelve a intentarlo.
  pause
  exit /b 1
)

if not exist "visor\node_modules" (
  echo Instalando dependencias locales por primera vez...
  call npm --prefix visor install
  if errorlevel 1 (
    echo [ERROR] Fallo la instalacion de dependencias.
    pause
    exit /b 1
  )
)

if not exist "visor\dist\index.html" (
  echo Preparando el visor y sincronizando el contenido...
  call npm --prefix visor run build
  if errorlevel 1 (
    echo [ERROR] No se pudo compilar el visor.
    pause
    exit /b 1
  )
)

echo Iniciando servidor local...
echo (Cierra esta ventana cuando termines de estudiar.)
echo.
node visor\scripts\serve-local.mjs --open
pause
