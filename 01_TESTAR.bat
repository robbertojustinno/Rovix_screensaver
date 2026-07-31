@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo ERRO: Node.js/npm nao encontrado.
  echo Instale o Node.js LTS e abra este arquivo novamente.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Instalando dependencias pela primeira vez...
  call npm install
  if errorlevel 1 goto :erro
)
call npm start
exit /b
:erro
echo.
echo ERRO durante a instalacao ou execucao.
pause
