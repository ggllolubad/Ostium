@echo off
title Ostium path sweep
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0run_path_sweep.ps1"
pause
