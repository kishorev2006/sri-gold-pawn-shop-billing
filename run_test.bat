@echo off
title Jeyam Adagu Viyaparam - TEST Mode Runner
cd /d "%~dp0"

:: Ensure Electron launches as GUI and uses TEST environment
set ELECTRON_RUN_AS_NODE=
set APP_ENV=test

echo ========================================================
echo   Jeyam Adagu Viyaparam - Launching in TEST Mode
echo   Active DB: C:\Users\Kishore\OneDrive\Desktop\sri_gold_pawn_shop_testing.sqlite
echo   Window Title: Jeyam Adagu Viyaparam [TEST DATABASE]
echo ========================================================
echo.

npm run dev:test
pause

