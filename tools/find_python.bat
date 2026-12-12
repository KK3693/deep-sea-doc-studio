@echo off
rem Finds Python and sets PY (used by the numbered launchers).
set "PY="
py -3 -c "import sys" >nul 2>&1 && set "PY=py -3"
if not defined PY python -c "import sys" >nul 2>&1 && set "PY=python"
if not defined PY (
  echo Python was not found.
  echo Install Python 3.12 from python.org and tick "Add python.exe to PATH" on the first screen,
  echo then close this window and double-click this file again.
  pause
  exit /b 1
)
exit /b 0
