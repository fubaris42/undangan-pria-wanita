#!/usr/bin/env bash
# Rebuild the generated vector sources and assemble index.html.
# Requires Python 3.11+ with `pip install -r scripts/requirements.txt`.
set -euo pipefail
cd "$(dirname "$0")/.."
python3 scripts/build_calligraphy.py
python3 scripts/build_botanicals.py
python3 scripts/assemble.py
