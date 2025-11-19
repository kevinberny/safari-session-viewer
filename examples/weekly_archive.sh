#!/bin/bash
#
# Weekly Safari Tab Archive
#
# Description:
#   Creates a comprehensive weekly archive of Safari tabs.
#   Organizes by week number (e.g., 2025-W47).
#
# Usage:
#   ./weekly_archive.sh
#
# Setup:
#   chmod +x weekly_archive.sh
#
#   Add to crontab for automatic weekly archives (every Friday at 6 PM):
#   crontab -e
#   # Add: 0 18 * * 5 /path/to/weekly_archive.sh
#

# Configuration
ARCHIVE_BASE="$HOME/Archives/Safari_Tabs"
WEEK=$(date +"%Y-W%V")
YEAR=$(date +"%Y")
WEEK_DIR="$ARCHIVE_BASE/$YEAR/$WEEK"

# Script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && cd .. && pwd )"

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║     Weekly Safari Tab Archive             ║${NC}"
echo -e "${BLUE}╔═══════════════════════════════════════════╗${NC}"
echo ""
echo "Week: $WEEK"
echo "Date: $(date +"%Y-%m-%d %H:%M:%S")"
echo "Output: $WEEK_DIR"
echo ""

# Create directory
mkdir -p "$WEEK_DIR"

# Capture tabs
echo -e "${BLUE}📸 Capturing tabs...${NC}"
cd "$SCRIPT_DIR"

python3 src/main.py \
  --format markdown pdf json \
  --output "$WEEK_DIR" \
  --workers 10 \
  --timeout 60 \
  --verbose

# Check result
if [ $? -ne 0 ]; then
    echo -e "${RED}✗ Capture failed${NC}"
    exit 1
fi

echo ""
echo -e "${GREEN}✓ Capture completed${NC}"
echo ""

# Create archive
echo -e "${BLUE}📦 Creating compressed archive...${NC}"
cd "$ARCHIVE_BASE/$YEAR"

tar -czf "$WEEK.tar.gz" "$WEEK/"

if [ $? -eq 0 ]; then
    SIZE=$(du -h "$WEEK.tar.gz" | cut -f1)
    echo -e "${GREEN}✓ Archive created: $WEEK.tar.gz ($SIZE)${NC}"
    
    # Optional: Remove uncompressed directory to save space
    # Uncomment the next line to enable
    # rm -rf "$WEEK/"
else
    echo -e "${YELLOW}⚠ Archive creation failed${NC}"
fi

# Statistics
echo ""
echo -e "${BLUE}📊 Statistics:${NC}"

WEBARCHIVE_COUNT=$(find "$WEEK_DIR/webarchives" -type f 2>/dev/null | wc -l)
THUMBNAIL_COUNT=$(find "$WEEK_DIR/thumbnails" -type f 2>/dev/null | wc -l)

echo "  Tabs captured: $WEBARCHIVE_COUNT"
echo "  Thumbnails: $THUMBNAIL_COUNT"

if [ -f "$ARCHIVE_BASE/$YEAR/$WEEK.tar.gz" ]; then
    ARCHIVE_SIZE=$(du -h "$ARCHIVE_BASE/$YEAR/$WEEK.tar.gz" | cut -f1)
    echo "  Archive size: $ARCHIVE_SIZE"
fi

# Total archives
TOTAL_ARCHIVES=$(find "$ARCHIVE_BASE" -name "*.tar.gz" | wc -l)
TOTAL_SIZE=$(du -sh "$ARCHIVE_BASE" | cut -f1)
echo "  Total archives: $TOTAL_ARCHIVES"
echo "  Total disk usage: $TOTAL_SIZE"

# Optional: Clean up old archives (keep last 12 weeks)
echo ""
echo -e "${BLUE}🧹 Cleanup:${NC}"
echo "Removing archives older than 12 weeks..."

find "$ARCHIVE_BASE" -type f -name "*.tar.gz" -mtime +84 -delete 2>/dev/null
find "$ARCHIVE_BASE" -type d -name "20*-W*" -mtime +84 -exec rm -rf {} \; 2>/dev/null

REMAINING=$(find "$ARCHIVE_BASE" -name "*.tar.gz" | wc -l)
echo "Remaining archives: $REMAINING"

# Summary
echo ""
echo -e "${GREEN}╔═══════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║           Archive Complete!               ║${NC}"
echo -e "${GREEN}╚═══════════════════════════════════════════╝${NC}"
echo ""
echo "Archive location: $ARCHIVE_BASE/$YEAR/$WEEK.tar.gz"
echo ""
echo "To extract:"
echo "  cd $ARCHIVE_BASE/$YEAR"
echo "  tar -xzf $WEEK.tar.gz"
echo ""
