#!/usr/bin/env bash
# Uploads everything in site/ to the web server over encrypted FTP (FTPS).
# It only adds or replaces files. It never deletes anything on the server.
# Needs FTP_SERVER, FTP_USERNAME and FTP_PASSWORD (GitHub secrets, never in this repo).
set -euo pipefail

: "${FTP_SERVER:?FTP_SERVER secret is missing}"
: "${FTP_USERNAME:?FTP_USERNAME secret is missing}"
: "${FTP_PASSWORD:?FTP_PASSWORD secret is missing}"

cd "$(dirname "$0")/../site"

# Keep the login in a private temporary file, so it never shows up in the log or the process list.
login="$(mktemp)"
trap 'rm -f "$login"' EXIT
chmod 600 "$login"
esc() { printf '%s' "$1" | sed 's/[\\"]/\\&/g'; }
printf 'user = "%s:%s"\n' "$(esc "$FTP_USERNAME")" "$(esc "$FTP_PASSWORD")" > "$login"

# --ssl-reqd: stop if the connection can't be encrypted.
ftp() { curl --silent --show-error --fail --ssl-reqd --connect-timeout 30 --max-time 300 --config "$login" "$@"; }

echo "Checking that this is the bringyourownbrain.org folder..."
if ! page="$(ftp "ftp://$FTP_SERVER/connect-v2.html")" || [[ "$page" != *bringYourOwnBrain* ]]; then
  echo "::error::Stopped before uploading anything. The line above says why: a login or certificate problem, or the wrong folder."
  exit 1
fi

find . -type f | sed 's|^\./||' | sort | while IFS= read -r file; do
  name="$(basename "$file")"
  # Upload under a temporary name, then swap it in, so visitors never get half a file.
  ftp --ftp-create-dirs -T "$file" -Q "-RNFR $name.uploading" -Q "-RNTO $name" "ftp://$FTP_SERVER/$file.uploading"
  echo "Uploaded $file"
done

echo "Done."
