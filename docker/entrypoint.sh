#!/bin/sh
# Prepares the persistent disk, then starts the Next.js server.
#
# The disk holds everything the admin panel edits, so a redeploy never loses
# the catalogue or uploaded images:
#   $DUINECRAFT_DATA_DIR/products.json  settings.json  theme.json
#   $DUINECRAFT_UPLOADS_DIR/            product images (served as /uploads/*)
#
# On the first boot the files shipped in the image (data/) are copied across;
# after that the disk wins and the image copies are ignored.

set -eu

data="${DUINECRAFT_DATA_DIR:-/data}"
uploads="${DUINECRAFT_UPLOADS_DIR:-$data/uploads}"
mkdir -p "$data" "$uploads"

for file in products.json settings.json theme.json; do
  if [ ! -f "$data/$file" ] && [ -f "/app/data/$file" ]; then
    cp "/app/data/$file" "$data/$file"
  fi
done

exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p "${PORT:-3000}"
