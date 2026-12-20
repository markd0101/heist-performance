@echo off
cd /d "%~dp0"
where py >nul 2>&1
if %errorlevel%==0 (py start.py) else (python start.py)
pause
