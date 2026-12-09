@echo off
cd /d "%~dp0"
start "Atlas Relief Dashboard" http://localhost:8765
py -m http.server 8765 --bind 127.0.0.1
if errorlevel 1 python -m http.server 8765 --bind 127.0.0.1
