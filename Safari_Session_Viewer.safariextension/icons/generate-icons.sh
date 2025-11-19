#!/bin/bash

# Script to generate icon files from SVG

echo "Generating extension icons from SVG..."
echo ""

SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"
SVG_FILE="$SCRIPT_DIR/../icon.svg"

if [ ! -f "$SVG_FILE" ]; then
    echo "Error: icon.svg not found at $SVG_FILE"
    exit 1
fi

# Try different tools in order of preference
if command -v rsvg-convert &> /dev/null; then
    echo "Using rsvg-convert..."
    rsvg-convert -w 16 -h 16 "$SVG_FILE" > "$SCRIPT_DIR/icon-16.png"
    rsvg-convert -w 32 -h 32 "$SVG_FILE" > "$SCRIPT_DIR/icon-32.png"
    rsvg-convert -w 48 -h 48 "$SVG_FILE" > "$SCRIPT_DIR/icon-48.png"
    rsvg-convert -w 128 -h 128 "$SVG_FILE" > "$SCRIPT_DIR/icon-128.png"
    echo "✅ Icons generated successfully with rsvg-convert"
elif command -v convert &> /dev/null; then
    echo "Using ImageMagick convert..."
    convert -background none "$SVG_FILE" -resize 16x16 "$SCRIPT_DIR/icon-16.png"
    convert -background none "$SVG_FILE" -resize 32x32 "$SCRIPT_DIR/icon-32.png"
    convert -background none "$SVG_FILE" -resize 48x48 "$SCRIPT_DIR/icon-48.png"
    convert -background none "$SVG_FILE" -resize 128x128 "$SCRIPT_DIR/icon-128.png"
    echo "✅ Icons generated successfully with ImageMagick"
elif command -v sips &> /dev/null; then
    echo "Using macOS sips (converting via PNG intermediate)..."

    # First convert SVG to a large PNG
    qlmanage -t -s 512 -o /tmp "$SVG_FILE" &> /dev/null
    TEMP_PNG="/tmp/icon.svg.png"

    if [ -f "$TEMP_PNG" ]; then
        sips -z 16 16 "$TEMP_PNG" --out "$SCRIPT_DIR/icon-16.png" &> /dev/null
        sips -z 32 32 "$TEMP_PNG" --out "$SCRIPT_DIR/icon-32.png" &> /dev/null
        sips -z 48 48 "$TEMP_PNG" --out "$SCRIPT_DIR/icon-48.png" &> /dev/null
        sips -z 128 128 "$TEMP_PNG" --out "$SCRIPT_DIR/icon-128.png" &> /dev/null
        rm "$TEMP_PNG"
        echo "✅ Icons generated successfully with sips"
    else
        echo "❌ Could not generate intermediate PNG"
        exit 1
    fi
else
    echo "❌ No suitable image conversion tool found."
    echo ""
    echo "Please install one of the following:"
    echo "  - rsvg-convert (librsvg): brew install librsvg"
    echo "  - ImageMagick: brew install imagemagick"
    echo ""
    echo "Or manually convert icon.svg to PNG files at sizes: 16, 32, 48, 128"
    exit 1
fi

echo ""
echo "Generated icons:"
ls -lh "$SCRIPT_DIR"/*.png 2>/dev/null || echo "No PNG files found"
