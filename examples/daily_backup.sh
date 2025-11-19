#!/bin/bash
#
# Daily Safari Tab Backup Script
#
# Description:
#   Captures all Safari tabs and saves them with date-stamped directory.
#   Useful for maintaining a daily archive of your research/work sessions.
#
# Usage:
#   ./daily_backup.sh
#
# Setup:
#   chmod +x daily_backup.sh
#   
#   Add to crontab for automatic daily backups:
#   crontab -e
#   # Add: 0 18 * * * /path/to/daily_backup.sh
#   # (Runs daily at 6 PM)
#

# Configuration
BACKUP_DIR="$HOME/Safari_Backups"
DATE=$(date +"%Y-%m-%d")
TIMESTAMP=$(date +"%Y-%m-%d_%H-%M-%S")
OUTPUT_DIR="$BACKUP_DIR/$DATE"

# Script directory (adjust if needed)
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && cd .. && pwd )"

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}Safari Tab Backup${NC}"
echo "Date: $DATE"
echo "Time: $(date +"%H:%M:%S")"
echo "Output: $OUTPUT_DIR"
echo ""

# Create backup directory
mkdir -p "$OUTPUT_DIR"

# Run capture
echo -e "${BLUE}Capturing tabs...${NC}"
cd "$SCRIPT_DIR"

python3 src/main.py \
  --format markdown pdf json \
  --output "$OUTPUT_DIR" \
  --workers 8 \
  --timeout 60

# Check if successful
if [ $? -eq 0 ]; then
    echo ""
    echo -e "${GREEN}✓ Backup completed successfully${NC}"
    echo "Location: $OUTPUT_DIR"
    
    # Count files
    WEBARCHIVE_COUNT=$(ls -1 "$OUTPUT_DIR/webarchives" 2>/dev/null | wc -l)
    THUMBNAIL_COUNT=$(ls -1 "$OUTPUT_DIR/thumbnails" 2>/dev/null | wc -l)
    
    echo "Web archives: $WEBARCHIVE_COUNT"
    echo "Thumbnails: $THUMBNAIL_COUNT"
    
    # Optional: Create compressed archive
    if command -v tar &> /dev/null; then
        echo ""
        echo "Creating compressed archive..."
        cd "$BACKUP_DIR"
        tar -czf "$DATE.tar.gz" "$DATE/"
        
        if [ $? -eq 0 ]; then
            ARCHIVE_SIZE=$(du -h "$DATE.tar.gz" | cut -f1)
            echo -e "${GREEN}✓ Archive created: $DATE.tar.gz ($ARCHIVE_SIZE)${NC}"
        fi
    fi
    
    # Optional: Clean up old backups (keep last 30 days)
    echo ""
    echo "Cleaning old backups (>30 days)..."
    find "$BACKUP_DIR" -type d -name "20*" -mtime +30 -exec rm -rf {} \; 2>/dev/null
    find "$BACKUP_DIR" -type f -name "*.tar.gz" -mtime +30 -delete 2>/dev/null
    
    OLD_COUNT=$(find "$BACKUP_DIR" -type d -name "20*" | wc -l)
    echo "Remaining backups: $OLD_COUNT"
    
else
    echo ""
    echo -e "${RED}✗ Backup failed${NC}"
    exit 1
fi

echo ""
echo "Done!"
