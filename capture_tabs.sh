#!/bin/bash
#
# Safari Tab Capture - Convenient wrapper script
#
# Usage:
#   ./capture_tabs.sh              # Generate Markdown
#   ./capture_tabs.sh --format pdf # Generate PDF
#

# Get the directory where this script is located
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"

# Run the Python script
python3 "$SCRIPT_DIR/src/main.py" "$@"
