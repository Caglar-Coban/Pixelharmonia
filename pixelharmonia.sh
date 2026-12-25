#!/bin/sh
# Browser edition for macOS and Linux. Windows: Pixelharmonia.cmd
cd "$(dirname "$0")" && exec python3 -m pixelharmonia "$@"
