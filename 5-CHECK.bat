@echo off
title 5-CHECK
cd /d "%~dp0"
call tools\find_python.bat || exit /b 1
echo Measuring out\episode.mp4 and every .mp4 in the check folder against the Depth Theory numbers...
%PY% tools\check.py
echo.
pause
