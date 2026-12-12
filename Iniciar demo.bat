@echo off
rem Doble clic en Windows para abrir el demo (no necesita internet una vez instalado).
cd /d "%~dp0"
where node >nul 2>nul || (echo Falta Node.js. Instalalo desde https://nodejs.org ^(version LTS^) y vuelve a intentar. & pause & exit /b 1)
if not exist node_modules (echo Instalando por primera vez ^(necesita internet^)... & call npm install || (pause & exit /b 1))
if not exist out (echo Preparando el demo... & call npm run build || (pause & exit /b 1))
node scripts\servir.mjs
pause
