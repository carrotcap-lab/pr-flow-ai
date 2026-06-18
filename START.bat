@echo off
chcp 65001 > nul
title PR Flow AI

echo.
echo  =========================================
echo   PR Flow AI - 서버 시작 중...
echo  =========================================
echo.

cd /d "%~dp0"

:: 기존 포트 3000 사용 중인 프로세스 종료
for /f "tokens=5" %%a in ('netstat -ano ^| find ":3000 "') do (
    taskkill /PID %%a /F >nul 2>&1
)

echo  [1/3] 빌드 확인...
if not exist ".next" (
    echo  빌드 파일 없음 - 빌드 실행 중 (최초 1회)
    npm run build
)

echo  [2/3] 서버 시작...
start "PR Flow AI Server" cmd /k "cd /d "%~dp0" && npm start"

echo  [3/3] 브라우저 열기 대기 중 (4초)...
timeout /t 4 /nobreak > nul

echo  브라우저를 열고 있습니다...
start "" "http://localhost:3000/generator"

echo.
echo  =========================================
echo   서버 주소: http://localhost:3000
echo   생성 도구: http://localhost:3000/generator
echo  =========================================
echo.
echo  서버를 종료하려면 서버 창을 닫으세요.
timeout /t 3 /nobreak > nul
