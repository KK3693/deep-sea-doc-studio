@echo off
title 4-RENDER-ALL (keep the PC awake)
cd /d "%~dp0"
call tools\find_python.bat || exit /b 1
%PY% tools\render.py all || (echo RENDER FAILED - send this window's text to Claude & pause & exit /b 1)
echo.
%PY% tools\check.py out\episode.mp4
echo.
echo Your video: out\episode.mp4   Report: check\report.txt
pause
