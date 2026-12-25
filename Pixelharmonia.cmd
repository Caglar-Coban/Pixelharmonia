@echo off
title Pixelharmonia
cd /d "%~dp0"
py -3 -m pixelharmonia
if errorlevel 1 pause
