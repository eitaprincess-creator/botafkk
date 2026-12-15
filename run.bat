@echo off
cd /d "%~dp0"
if not exist .env (
  echo Missing .env file.
  echo Copy .env.example to .env and add your DISCORD_TOKEN.
  echo.
  pause
  exit /b 1
)
npm start
pause
