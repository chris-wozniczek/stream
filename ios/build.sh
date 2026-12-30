#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"

xcodebuild -project Stream.xcodeproj -scheme Stream \
  -destination "${DESTINATION:-generic/platform=iOS Simulator}" \
  -derivedDataPath build CODE_SIGNING_ALLOWED=NO "$@"
