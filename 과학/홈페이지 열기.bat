@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo [오류] Node.js가 설치되어 있지 않아요. https://nodejs.org 에서 설치한 뒤 다시 열어 주세요.
  pause
  exit /b
)
echo 홈페이지 서버를 켜는 중이에요...
start "" cmd /c "timeout /t 1 /nobreak >nul & start http://localhost:8080"
node server.js
pause
