# Safari Session Viewer

A Safari extension that displays all open windows and tabs with preview images, similar to the "Show Windows Sessions" feature in the Tab Suspender Chrome extension.

## Features

- 📱 View all open windows and tabs in a clean, organized layout
- 🖼️ Automatic screenshot capture and preview images for each tab
- 🔄 Real-time updates as you browse
- 🎯 Click any tab preview to instantly switch to that tab
- 💾 Automatic cleanup of old screenshots to save storage

## Installation

### For Safari on macOS

Since Safari requires extensions to be packaged as Safari Web Extensions, you have two options:

#### Option 1: Convert to Safari App Extension (Recommended for Distribution)

1. Open Xcode
2. Create a new project: File > New > Project
3. Select "Safari Extension App" template
4. Copy all files from `Safari_Session_Viewer.safariextension` to the extension folder in your Xcode project
5. Build and run the project
6. Enable the extension in Safari Preferences > Extensions

#### Option 2: Use Safari's Developer Mode (For Testing)

1. Enable Safari's Develop menu:
   - Open Safari
   - Go to Safari > Preferences > Advanced
   - Check "Show Develop menu in menu bar"

2. Enable unsigned extensions:
   - Go to Develop > Allow Unsigned Extensions
   - Note: You'll need to do this each time you restart Safari

3. Load the extension:
   - Go to Safari > Preferences > Extensions
   - Enable Developer Mode (if not already enabled)
   - Click the + button and navigate to `Safari_Session_Viewer.safariextension`
   - Enable the extension

#### Option 3: Use xcrun (Command Line)

Safari 14+ requires extensions to be converted to Safari App Extensions. Use this script:

```bash
# Create an Xcode project from the extension
xcrun safari-web-extension-converter /path/to/Safari_Session_Viewer.safariextension
```

Then open the generated Xcode project and build it.

## Usage

1. Click the Safari Session Viewer icon in the Safari toolbar
2. Click "Show Windows Sessions" button
3. View all your windows and tabs with preview images
4. Click any tab card to switch to that tab
5. Use the Refresh button to update the view

### Keyboard Shortcut

Press `Cmd+Shift+S` to quickly open the sessions view.

## How It Works

### Screenshot Capture

The extension automatically captures screenshots of active tabs as you browse:
- Screenshots are captured when a tab finishes loading
- Only active tabs are captured to avoid performance issues
- Screenshots are stored locally using the browser's storage API
- Old screenshots are automatically cleaned up when tabs are closed

### Privacy

- All screenshots are stored locally on your device
- No data is sent to external servers
- Screenshots are automatically deleted when tabs are closed

## Browser Compatibility

This extension uses the WebExtensions API and is designed for Safari. The same codebase can potentially work in:
- Safari 14+ (with conversion to Safari App Extension)
- Chrome/Edge (minor manifest adjustments needed)
- Firefox (minor manifest adjustments needed)

## Technical Details

### Files

- `manifest.json` - Extension configuration
- `popup.html/js` - Toolbar popup UI
- `sessions.html/js/css` - Main sessions viewer page
- `background.js` - Background script for screenshot capture

### Permissions

- `tabs` - Required to enumerate and access tab information
- `storage` - Required to store screenshots locally
- `<all_urls>` - Required to capture screenshots of web pages

## Known Limitations

1. Cannot capture screenshots of:
   - Safari's internal pages (about:, safari-web-extension://)
   - Browser UI elements
   - Certain protected pages

2. Screenshot capture requires tabs to be briefly activated

3. Storage is limited by browser's local storage quota (typically 10MB)

## Development

To modify the extension:

1. Edit the source files in `Safari_Session_Viewer.safariextension/`
2. Reload the extension in Safari (Develop > Reload Extension)
3. Refresh the sessions page to see changes

## Credits

Inspired by the [Tab Suspender for Chrome](https://github.com/sergey-drpa/Tab-Suspender) extension.

## License

MIT License - Feel free to use and modify as needed.
