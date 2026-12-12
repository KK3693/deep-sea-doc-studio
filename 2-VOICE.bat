@echo off
title 2-VOICE (free voice + music)
cd /d "%~dp0"
call tools\find_python.bat || exit /b 1
echo Reading episode\script.txt and recording the narration with the free voice...
%PY% tools\voice.py || (echo VOICE FAILED - send this window's text to Claude & pause & exit /b 1)
echo.
echo Adding the music bed and mixing...
%PY% tools\music.py || (echo MIX FAILED - send this window's text to Claude & pause & exit /b 1)
echo.
echo DONE. Next: 3-RENDER-TEST
pause
