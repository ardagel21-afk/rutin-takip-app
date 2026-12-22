@echo off
title FocusPulse - Uygulama Baslatici
echo ===================================================
echo   FocusPulse Duo Uygulamasi Baslatiliyor...
echo ===================================================
echo.
echo Tarayici aciliyor: http://localhost:5173
echo.
timeout /t 2 >nul
start http://localhost:5173
npm run dev
