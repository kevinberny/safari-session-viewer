#!/bin/bash

# Enable unsigned extensions in Safari
# Run this script if Safari resets the "Allow Unsigned Extensions" setting

echo "🔧 Enabling unsigned extensions in Safari..."

# Set the preference
defaults write com.apple.Safari.SandboxBroker AllowUnsignedExtensions -bool true

# Verify it was set
if defaults read com.apple.Safari.SandboxBroker AllowUnsignedExtensions 2>/dev/null | grep -q 1; then
    echo "✅ Setting applied successfully"
    echo ""
    echo "📝 Note: Safari must be restarted for this to take effect"
    echo ""

    # Ask if user wants to restart Safari now
    read -p "Restart Safari now? (y/n) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "🔄 Restarting Safari..."
        osascript -e 'tell application "Safari" to quit' 2>/dev/null
        sleep 2
        osascript -e 'tell application "Safari" to activate'
        echo "✅ Safari restarted"
        echo ""
        echo "Go to Safari > Develop and verify 'Allow Unsigned Extensions' is checked"
    fi
else
    echo "❌ Failed to apply setting"
    exit 1
fi
