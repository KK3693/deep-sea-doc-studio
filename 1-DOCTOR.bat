@echo off
title 1-DOCTOR
cd /d "%~dp0"
call tools\find_python.bat || exit /b 1
echo Checking this PC and installing what is missing. The first run downloads about 600 MB.
echo.
%PY% tools\doctor.py
echo.
pause
