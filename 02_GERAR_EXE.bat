@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo ERRO: Node.js/npm nao encontrado.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Instalando dependencias...
  call npm install
  if errorlevel 1 goto :erro
)
echo Gerando executavel portatil...
call npm run build:portable
if errorlevel 1 goto :erro
echo.
echo PRONTO. Veja a pasta dist.
pause
exit /b
:erro
echo.
echo ERRO NA GERACAO.
pause
