@echo off
cd /d "%~dp0"
echo Open http://localhost:8002 in your browser.
py -m http.server 8002 --directory dist
pause
