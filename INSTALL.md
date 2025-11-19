# Safari Session Viewer - Installation Guide

This guide will walk you through installing and using the Safari Session Viewer extension.

## Quick Start

The extension is located in the `Safari_Session_Viewer.safariextension` directory.

### Method 1: Convert to Safari App Extension (Recommended)

This is the recommended method for Safari 14+. It will create an Xcode project that you can build and distribute.

```bash
cd Safari_Session_Viewer.safariextension
./convert-to-safari.sh
```

This will:
1. Convert the WebExtension to a Safari App Extension
2. Create an Xcode project
3. Open the project in Xcode (or provide instructions)

Then:
1. Click the "Run" button in Xcode (or press Cmd+R)
2. Safari will open automatically
3. Go to Safari > Preferences > Extensions
4. Enable "Safari Session Viewer"

### Method 2: Load Unpacked Extension (For Testing)

**Note**: Safari has increasingly restricted loading unpacked extensions. This method may not work on newer versions of Safari without additional configuration.

1. Enable Developer features in Safari:
   - Safari > Preferences > Advanced
   - Check "Show Develop menu in menu bar"

2. Enable unsigned extensions:
   - Develop > Allow Unsigned Extensions
   - **Important**: You'll need to re-enable this each time you restart Safari

3. Load the extension:
   - Safari > Preferences > Extensions
   - Click the "+" button (if available)
   - Navigate to `Safari_Session_Viewer.safariextension`
   - Select the directory

## Using the Extension

### Opening the Session Viewer

Once installed, you have three ways to open the session viewer:

1. **Toolbar Button**: Click the Safari Session Viewer icon in Safari's toolbar
2. **Keyboard Shortcut**: Press `Cmd+Shift+S`
3. **Popup**: The toolbar icon opens a popup with a "Show Windows Sessions" button

### What You'll See

The session viewer displays:
- All open Safari windows
- All tabs in each window
- Preview screenshots for each tab (when available)
- Tab titles and URLs

### Interacting with Tabs

- **Click any tab card** to switch to that tab and window
- **Hover over a tab** for 1 second to see a zoomed preview
- **Click the Refresh button** to update the view with current tabs

## Features

### Screenshot Capture

The extension automatically captures screenshots of tabs:
- Screenshots are taken when tabs finish loading
- Only active tabs are captured to avoid performance issues
- Screenshots are stored locally in your browser
- Old screenshots are automatically cleaned up

### Privacy

- All data stays on your device
- No information is sent to external servers
- Screenshots are automatically deleted when tabs close

## Troubleshooting

### Extension Doesn't Appear

1. Make sure you've enabled the extension in Safari Preferences
2. Try restarting Safari
3. Check that "Allow Unsigned Extensions" is enabled (for unpacked method)

### Screenshots Not Showing

1. Screenshots only work for regular web pages
2. Cannot capture:
   - Safari internal pages (about:, safari-web-extension://)
   - Chrome/browser UI pages
   - Some protected pages
3. Try refreshing the session viewer after tabs have loaded

### Keyboard Shortcut Not Working

1. Go to Safari > Preferences > Extensions
2. Click on Safari Session Viewer
3. Check if the keyboard shortcut is assigned
4. Make sure no other extension is using `Cmd+Shift+S`

### "Allow Unsigned Extensions" Keeps Resetting

This is expected behavior in Safari. The setting resets each time you quit Safari. Solutions:
- Use Method 1 (Convert to Safari App Extension) for a permanent solution
- Re-enable the setting each time you launch Safari (for testing only)

## Uninstallation

### For Safari App Extension (Method 1)

1. Delete the app from your Applications folder
2. The extension will be automatically removed

### For Unpacked Extension (Method 2)

1. Safari > Preferences > Extensions
2. Select "Safari Session Viewer"
3. Click "Uninstall"

## Development

### Modifying the Extension

1. Edit files in `Safari_Session_Viewer.safariextension/`
2. If using Method 1, rebuild in Xcode
3. If using Method 2, reload the extension:
   - Develop > Reload Extension

### File Structure

```
Safari_Session_Viewer.safariextension/
├── manifest.json          # Extension configuration
├── popup.html/js          # Toolbar popup
├── sessions.html/js/css   # Main session viewer page
├── background.js          # Background service worker
├── icons/                 # Extension icons
└── README.md             # Documentation
```

## Need Help?

- Check the README.md in the extension directory for more details
- Review Safari's extension development documentation
- Make sure you're using Safari 14 or later

## Next Steps

After installation:
1. Open several tabs in different windows
2. Click the extension icon or press Cmd+Shift+S
3. Explore your windows and tabs
4. Click on any tab card to navigate to it

Enjoy your Safari Session Viewer! 🎉
