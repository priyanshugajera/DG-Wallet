@echo off
setlocal
cd /d "%~dp0"
title DG Wallet - Development Server

echo ==============================================
echo          DG WALLET - STARTING
echo ==============================================
echo.
if not exist "backend\node_modules" (
  echo Backend packages are missing. Please run INSTALL.bat first.
  goto stop
)
if not exist "frontend\node_modules" (
  echo Frontend packages are missing. Please run INSTALL.bat first.
  goto stop
)
if not exist "backend\.env" (
  echo WARNING: backend\.env was not found.
  echo Copy backend\.env.example to backend\.env and configure it first.
  echo.
)
call npm run dev

echo.
echo DG Wallet development servers have stopped.
:stop
echo.
pause
