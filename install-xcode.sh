#!/bin/bash

echo "Safari Session Viewer - Xcode Installation Helper"
echo "=================================================="
echo ""
echo "Safari 17+ requires extensions to be built with Xcode."
echo "Your Safari version: 26.0.1"
echo ""
echo "This script will help you install Xcode and convert the extension."
echo ""

# Check if Xcode is already installed
if [ -d "/Applications/Xcode.app" ]; then
    echo "✅ Xcode is already installed!"
    echo ""

    # Set Xcode path
    echo "Setting Xcode as active developer directory..."
    sudo xcode-select -s /Applications/Xcode.app/Contents/Developer

    # Check version
    XCODE_VERSION=$(xcodebuild -version 2>&1 | head -n 1)
    echo "Xcode version: $XCODE_VERSION"
    echo ""

    # Accept license if needed
    echo "Accepting Xcode license (if needed)..."
    sudo xcodebuild -license accept 2>/dev/null

    echo "✅ Xcode is ready!"
    echo ""
    echo "Now converting the extension..."
    cd "$(dirname "$0")/Safari_Session_Viewer.safariextension"
    ./convert-to-safari.sh

else
    echo "❌ Xcode is not installed."
    echo ""
    echo "To install Xcode, you have two options:"
    echo ""
    echo "Option 1: Install from Mac App Store (Recommended)"
    echo "  1. Open the App Store app"
    echo "  2. Search for 'Xcode'"
    echo "  3. Click 'Get' or 'Install'"
    echo "  4. Wait for download (~13-14GB)"
    echo "  5. After installation, run this script again"
    echo ""
    echo "Option 2: Download from Apple Developer"
    echo "  1. Visit: https://developer.apple.com/xcode/"
    echo "  2. Download Xcode"
    echo "  3. Install it to /Applications/Xcode.app"
    echo "  4. Run this script again"
    echo ""
    echo "Alternatively, open the App Store to Xcode page:"
    echo ""

    read -p "Would you like to open the App Store to install Xcode? (y/n) " -n 1 -r
    echo ""
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Opening App Store..."
        open "macappstore://apps.apple.com/app/xcode/id497799835"
        echo ""
        echo "After Xcode is installed, run this script again:"
        echo "  $0"
    fi
fi
