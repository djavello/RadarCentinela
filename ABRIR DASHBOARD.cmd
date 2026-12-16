@echo off
cd /d "%~dp0"
py -3.14 dashboard.py
if errorlevel 1 pause
