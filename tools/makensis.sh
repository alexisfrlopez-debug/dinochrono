#!/bin/bash
# Wrapper NSIS (compilateur d'installateurs Windows) sans installation système.
# NSIS est extrait localement par build/setup-env.sh dans tools/nsis/.
HERE="$(cd "$(dirname "$0")" && pwd)"
export NSISDIR="$HERE/nsis/usr/share/nsis"
export PATH="$HERE/nsis/usr/bin:$PATH"
exec "$HERE/nsis/usr/bin/makensis" "$@"
