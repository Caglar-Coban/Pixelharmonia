#!/bin/sh
# Desktop app for macOS (dist/Pixelharmonia.app) and Linux (dist/Pixelharmonia/Pixelharmonia).
set -e
cd "$(dirname "$0")/.."
PY=${PYTHON:-.venv/bin/python}
if [ ! -x "$PY" ] && [ -z "$PYTHON" ]; then python3 -m venv .venv; fi
if [ "$(uname)" = Darwin ]; then PAKET="pywebview pyinstaller pillow"; else PAKET="pywebview[pyside6] pyinstaller"; fi
"$PY" -c "import webview, PyInstaller" 2>/dev/null || "$PY" -m pip install $PAKET
if [ -z "$NO_WEB" ]; then (cd web && npm install --no-audit --no-fund && npm run build); fi
KOK=$PWD
"$PY" paket/lisanslar.py
"$PY" -m PyInstaller --noconfirm --clean --windowed --name Pixelharmonia --icon "$KOK/paket/ikon.png" --osx-bundle-identifier com.github.caglar-coban.pixelharmonia \
  --add-data "$KOK/web/dist:web/dist" --add-data "$KOK/pixelharmonia/diller:pixelharmonia/diller" --add-data "$KOK/pixelharmonia/engine/LICENSE:lisans" \
  --add-data "$KOK/web/ses/KAYNAK.md:lisans" --add-data "$KOK/web/logo/KAYNAK.md:lisans/logo" --add-data "$KOK/build/lisanslar:lisans" --specpath build masaustu.py
# Older copies of these two break the graphics drivers of newer Linux systems; every Linux already has them.
if [ "$(uname)" = Linux ]; then rm -f dist/Pixelharmonia/_internal/libstdc++.so.6 dist/Pixelharmonia/_internal/libgcc_s.so.1; fi
