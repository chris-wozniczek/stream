#!/bin/bash
set -euo pipefail
cd "$SRCROOT/.."
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"
export STREAM_DIST="$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/dist"
"${NODE_BINARY:-node}" build.js
