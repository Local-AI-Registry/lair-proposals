#!/bin/bash
# Build every salesops page from salesops-src/src, then copy into the salesops repo.
# Usage: bash salesops-src/build/ship.sh            (expects the salesops repo cloned next to lair-proposals)
#        SALESOPS_DIR=/path/to/salesops bash salesops-src/build/ship.sh
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
export LP_ROOT=$(cd "$HERE/../.." && pwd)/
python3 "$HERE/build3.py" >/dev/null
python3 "$HERE/build_pb.py" >/dev/null
bash "$HERE/sync_salesops.sh"
