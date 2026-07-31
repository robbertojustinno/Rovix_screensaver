@echo off
setlocal
cd /d "%~dp0"
if not exist "dist\ROVIX_Guardian_Core.exe" (
  echo ERRO: dist\ROVIX_Guardian_Core.exe nao encontrado.
  echo Execute primeiro 02_GERAR_EXE.bat.
  pause
  exit /b 1
)
copy /y "dist\ROVIX_Guardian_Core.exe" "dist\ROVIX_Guardian_Core.scr" >nul
echo SCR criado em dist\ROVIX_Guardian_Core.scr
pause
