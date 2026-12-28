#!/bin/sh
# Runs when the site is built. Puts the Google Maps browser key from the host's private settings into the one file the game reads.
# The key itself never goes into this repository. With no key set, the file stays empty and the game uses its own city.
cd "$(dirname "$0")/../.." && printf '%s' "${VITE_GOOGLE_MAPS_API_KEY:-}" > explore/kigali/tiles-key.txt
