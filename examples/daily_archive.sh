#!/bin/bash
# Daily Archive Script
# Archives all Safari tabs at a scheduled time (e.g., end of day)

set -e

# Configuration
DATE=$(date +%Y%m%d)
TIME=$(date +%H%M%S)
OUTPUT_BASE="$HOME/Documents/safari_archives"
OUTPUT_DIR="$OUTPUT_BASE/$DATE"

# Create output directory
mkdir -p "$OUTPUT_DIR"

# Run capture
echo "Archiving Safari tabs..."
echo "Date: $DATE"
echo "Time: $TIME"
echo "Output: $OUTPUT_DIR"
echo ""

python3 src/main.py \
    --format markdown pdf json \
    --output "$OUTPUT_DIR" \
    --workers 10 \
    --timeout 45

echo ""
echo "✓ Archive complete!"
echo "Files saved to: $OUTPUT_DIR"
echo ""
echo "Contents:"
ls -lh "$OUTPUT_DIR"
