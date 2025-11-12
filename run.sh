#!/bin/bash

# ============================================
# Match-Me Quick Runner
# ============================================
# This wrapper ensures manage.sh is executable
# Usage: bash run.sh [command]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
MANAGE_SCRIPT="$SCRIPT_DIR/manage.sh"

# Ensure manage.sh exists
if [ ! -f "$MANAGE_SCRIPT" ]; then
    echo "Error: manage.sh not found!"
    exit 1
fi

# Make it executable if needed
if [ ! -x "$MANAGE_SCRIPT" ]; then
    chmod +x "$MANAGE_SCRIPT" 2>/dev/null || true
fi

# Run the main script
bash "$MANAGE_SCRIPT" "$@"
