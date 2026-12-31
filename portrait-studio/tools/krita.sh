#!/bin/bash
set -eu
export PORTRAIT_JOB="$(realpath "$1")"
test ! -e "$PORTRAIT_JOB/Mira.kra"
test ! -e "$PORTRAIT_JOB/done"
profile=$(mktemp -d)
export HOME="$profile" XDG_CONFIG_HOME="$profile/config" XDG_DATA_HOME="$profile/data" XDG_CACHE_HOME="$profile/cache"
plugins="$XDG_DATA_HOME/krita/pykrita"
mkdir -p "$plugins/portraitbatch" "$XDG_CONFIG_HOME"
cp "$(dirname "$0")/krita_export.py" "$plugins/portraitbatch/__init__.py"
cat >"$plugins/portraitbatch.desktop" <<'DESKTOP'
[Desktop Entry]
Type=Service
ServiceTypes=Krita/PythonPlugin
X-KDE-Library=portraitbatch
X-Python-2-Compatible=false
Name=Portrait Batch
Comment=Native layer export
DESKTOP
printf '[python]\nenable_portraitbatch=true\n' >"$XDG_CONFIG_HOME/kritarc"
trap 'rm -rf -- "$profile"' EXIT
timeout 100 xvfb-run -a dbus-run-session -- krita --nosplash
test -f "$PORTRAIT_JOB/done"
