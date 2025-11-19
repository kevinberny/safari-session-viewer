#!/bin/bash

# Script to convert WebExtension to Safari App Extension

echo "Safari Session Viewer - Conversion Script"
echo "=========================================="
echo ""

# Check if xcrun is available
if ! command -v xcrun &> /dev/null; then
    echo "Error: xcrun not found. Make sure you have Xcode installed."
    exit 1
fi

# Get the directory of this script
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" &> /dev/null && pwd )"

echo "Converting WebExtension to Safari App Extension..."
echo "Source directory: $SCRIPT_DIR"
echo ""

# Run the conversion
xcrun safari-web-extension-converter "$SCRIPT_DIR" \
    --app-name "Safari Session Viewer" \
    --bundle-identifier "com.example.safarisessionviewer" \
    --macos-only

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Conversion successful!"
    echo ""
    echo "Next steps:"
    echo "1. Open the generated Xcode project"
    echo "2. Build and run the project (Cmd+R)"
    echo "3. Enable the extension in Safari Preferences > Extensions"
    echo ""
else
    echo ""
    echo "❌ Conversion failed. Please check the error messages above."
    echo ""
fi
