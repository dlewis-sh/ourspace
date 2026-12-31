#!/usr/bin/env bash
set -euo pipefail

# Creates a timestamped backup archive of the SQLite database and uploaded media.
DATA_DIR="${1:-./data}"
BACKUP_DIR="${2:-./backups}"
STAMP="$(date +%Y%m%d-%H%M%S)"
ARCHIVE="${BACKUP_DIR}/ourspace-backup-${STAMP}.tar.gz"

mkdir -p "${BACKUP_DIR}"

if [ ! -d "${DATA_DIR}" ]; then
  echo "Data directory '${DATA_DIR}' not found."
  exit 1
fi

tar -czf "${ARCHIVE}" -C "${DATA_DIR}" .
echo "Backup saved to: ${ARCHIVE}"
