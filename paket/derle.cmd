@echo off
rem Masaustu surumu: dist\Pixelharmonia\Pixelharmonia.exe
cd /d "%~dp0.."
if not exist .venv\Scripts\python.exe py -3 -m venv .venv
.venv\Scripts\python.exe -c "import webview, PyInstaller" 2>nul || .venv\Scripts\python.exe -m pip install pywebview pyinstaller || exit /b 1
pushd web && call npm install --no-audit --no-fund && call npm run build && popd || exit /b 1
.venv\Scripts\python.exe paket\lisanslar.py || exit /b 1
.venv\Scripts\python.exe -m PyInstaller --noconfirm --clean --windowed --name Pixelharmonia --icon "%CD%\paket\ikon.ico" --add-data "%CD%\web\dist;web\dist" --add-data "%CD%\pixelharmonia\diller;pixelharmonia\diller" --add-data "%CD%\pixelharmonia\engine\LICENSE;lisans" --add-data "%CD%\web\ses\KAYNAK.md;lisans" --add-data "%CD%\web\logo\KAYNAK.md;lisans\logo" --add-data "%CD%\build\lisanslar;lisans" --specpath build masaustu.py || exit /b 1
copy /y paket\Pixelharmonia.exe.config dist\Pixelharmonia\ >nul
