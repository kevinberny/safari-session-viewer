# Chrome/Edge Session Viewer

A browser extension that displays all open windows and tabs with preview images, similar to the "Show Windows Sessions" feature in the Tab Suspender Chrome extension.

**This is the Chrome/Edge compatible version.** For Safari, see the `Safari_Session_Viewer.safariextension` folder.

## Quick Installation

### For Google Chrome:

1. Open Chrome and navigate to: `chrome://extensions/`
2. Enable **"Developer mode"** (toggle in top-right corner)
3. Click the **"Load unpacked"** button
4. Navigate to and select this folder: `Chrome_Session_Viewer`
5. The extension is now installed! 🎉

### For Microsoft Edge:

1. Open Edge and navigate to: `edge://extensions/`
2. Enable **"Developer mode"** (toggle on the left side)
3. Click the **"Load unpacked"** button
4. Navigate to and select this folder: `Chrome_Session_Viewer`
5. The extension is now installed! 🎉

## Features

- 📱 View all open windows and tabs in a clean, organized layout
- 🖼️ Automatic screenshot capture and preview images for each tab
- 🔄 Real-time updates as you browse
- 🎯 Click any tab preview to instantly switch to that tab
- 💾 Automatic cleanup of old screenshots to save storage
- ⌨️ Keyboard shortcut support

## Usage

### Opening the Session Viewer

1. Click the extension icon in your browser toolbar
2. Click **"Show Windows Sessions"** button
3. Or use the keyboard shortcut: **Ctrl+Shift+S** (Windows/Linux) or **Cmd+Shift+S** (Mac)

### What You'll See

- All open browser windows
- All tabs within each window
- Preview screenshots for each tab (when available)
- Tab titles and URLs

### Interacting with Tabs

- **Click any tab card** to switch to that tab and window
- **Hover over a tab** for 1 second to see a zoomed preview
- **Click the Refresh button** to update the view

## How It Works

### Screenshot Capture

The extension automatically captures screenshots of tabs:
- Screenshots are taken when tabs finish loading and are active
- Only active tabs are captured to avoid performance issues
- Screenshots are stored locally in your browser
- Old screenshots are automatically cleaned up when tabs close

### Privacy

- All screenshots are stored locally on your device
- No data is sent to external servers
- Screenshots are automatically deleted when tabs are closed
- Works completely offline

## Troubleshooting

### Extension doesn't appear after loading

- Make sure "Developer mode" is enabled
- Try reloading the extension (click the refresh icon)
- Check the browser console for errors

### Screenshots not showing

- Screenshots only work for regular web pages
- Cannot capture:
  - Browser internal pages (`chrome://`, `edge://`, `about:`)
  - Chrome Web Store pages
  - Some protected/restricted pages
- Try refreshing the session viewer after tabs have loaded

### Extension icon not visible

- Click the puzzle piece icon in the toolbar
- Find "Safari Session Viewer" and pin it

## Testing Before Safari Installation

**Why use this version?**

Installing the extension in Safari requires Xcode (a 13-14GB download). You can test the extension in Chrome or Edge first to:
- Make sure it meets your needs
- Verify functionality works as expected
- Try out the interface and features

Once you're satisfied, you can proceed with the Safari installation using the `Safari_Session_Viewer.safariextension` folder.

## Technical Details

### Differences from Safari Version

- Uses `chrome.*` API instead of `browser.*` for compatibility
- Same functionality and features
- Works in Chrome, Edge, Brave, and other Chromium-based browsers

### Permissions

- `tabs` - Required to enumerate and access tab information
- `storage` - Required to store screenshots locally
- `<all_urls>` - Required to capture screenshots of web pages

### Files

- `manifest.json` - Extension configuration
- `popup.html/js` - Toolbar popup UI
- `sessions.html/js/css` - Main sessions viewer page
- `background.js` - Background service worker for screenshot capture

## Known Limitations

1. Cannot capture screenshots of:
   - Browser internal pages
   - Chrome Web Store / Edge Add-ons pages
   - Certain protected pages
   - PDF viewer (in some cases)

2. Screenshot capture requires tabs to be briefly activated

3. Storage is limited by browser's local storage quota (typically 10MB for `chrome.storage.local`)

## Development

To modify the extension:

1. Edit the source files in this folder
2. Go to `chrome://extensions/` (or `edge://extensions/`)
3. Click the refresh icon on the extension card
4. Refresh the sessions page to see changes

## Credits

Inspired by the [Tab Suspender for Chrome](https://github.com/sergey-drpa/Tab-Suspender) extension.

## License

MIT License - Feel free to use and modify as needed.
