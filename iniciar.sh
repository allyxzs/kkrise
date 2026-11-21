#!/usr/bin/env bash
set -eu
cd -- "$(dirname -- "$0")"
echo 'Abra http://127.0.0.1:8000 no navegador. Ctrl+C encerra.'
exec python3 -m http.server 8000 --bind 127.0.0.1
