@echo off
title Ostium world sweep
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run_sweep.ps1" %*
pause
