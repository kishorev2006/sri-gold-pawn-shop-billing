@echo off
title Sri Gold Pawn Shop - TEST Mode Runner
cd /d "%~dp0"

:: Ensure Electron launches as GUI and uses TEST environment
set ELECTRON_RUN_AS_NODE=
set APP_ENV=test

echo ========================================================
echo   Sri Gold Pawn Shop Billing - Launching in TEST Mode
echo   Active DB: C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite
echo   Window Title: Sri Gold Pawn Shop Billing [TEST DATABASE]
echo ========================================================
echo.

npm run dev:test
pause

