@echo off
setlocal
cd /d "%~dp0"
title DG Wallet - Dependency Installer

echo ==============================================
echo          DG WALLET - INSTALLER
echo ==============================================
echo.
echo Checking Node.js and npm...
node --version
if errorlevel 1 goto node_error
npm --version
if errorlevel 1 goto node_error

echo.
echo Installing root, backend and frontend packages...
echo This may take a few minutes. Please keep this window open.
echo.
call npm install
if errorlevel 1 goto install_error

echo.
echo ==============================================
echo Installation completed successfully!
echo ==============================================
echo.
echo Next steps:
echo 1. Configure backend\.env
echo 2. Start MongoDB and configure replica set rs0
echo 3. Double-click START.bat or run npm run dev
echo.
pause
exit /b 0

:node_error
echo.
echo ERROR: Node.js or npm was not found.
echo Install Node.js 20 or newer, reopen this window, and try again.
echo Download: https://nodejs.org/
goto end_error

:install_error
echo.
echo ERROR: Package installation failed.
echo Check your internet connection and the npm error shown above.
echo You can retry with: npm install

goto end_error

:end_error
echo.
pause
exit /b 1
