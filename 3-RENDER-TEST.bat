@echo off
title 3-RENDER-TEST (first 30 seconds)
cd /d "%~dp0"
call tools\find_python.bat || exit /b 1
%PY% tools\render.py test || (echo RENDER FAILED - send this window's text to Claude & pause & exit /b 1)
echo.
%PY% tools\check.py out\test.mp4
echo.
echo Watch out\test.mp4. If it looks right and the opening lines PASS, run 4-RENDER-ALL.
pause
