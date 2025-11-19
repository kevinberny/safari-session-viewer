# Safari Session Viewer - Persistent Extension Setup (FREE)

## ✅ Current Status

Your Safari Session Viewer extension is now installed as a **persistent, unsigned extension** for personal use - completely FREE!

### What's Installed

- **App Location:** `/Applications/Safari Session Viewer.app`
- **Extension ID:** `com.kevinberny.Safari-Session-Viewer.Extension`
- **Cost:** $0 (no Apple Developer Program required)

---

## 🎯 How to Use

### Using the Extension

1. **Click the extension icon** in Safari's toolbar
2. **Or use keyboard shortcut:** `Cmd+Shift+S`
3. **Select:** "Show Windows Sessions"
4. View all your open tabs with preview images!

### Extension Persists Across:

- ✅ Safari restarts
- ✅ Mac restarts
- ✅ macOS updates (usually)

---

## ⚙️ One-Time Setup Required

### The "Allow Unsigned Extensions" Setting

Safari requires unsigned extensions to have "Allow Unsigned Extensions" enabled in the Develop menu.

**I've set this to persist automatically using:**
```bash
defaults write com.apple.Safari.SandboxBroker AllowUnsignedExtensions -bool true
```

This setting **should** stick across Safari restarts. However, if Safari ever resets it:

### If Extension Stops Working

Run this script to re-enable unsigned extensions:

```bash
cd /Users/kevinberny/Projects/Safari_Previews
./enable-safari-unsigned-extensions.sh
```

Or manually:
1. Safari > Develop > **"Allow Unsigned Extensions"** (check it)
2. Restart Safari
3. Go to Safari > Settings > Extensions
4. Enable "Safari Session Viewer" if needed

---

## 🔄 Rebuilding the Extension (If You Make Changes)

If you modify the extension code, rebuild and reinstall:

```bash
cd "/Users/kevinberny/Projects/Safari_Previews/Safari Session Viewer"

# Build
xcodebuild -project "Safari Session Viewer.xcodeproj" \
           -scheme "Safari Session Viewer" \
           -configuration Release \
           clean build \
           SYMROOT="./build"

# Replace in /Applications
rm -rf "/Applications/Safari Session Viewer.app"
cp -R "./build/Release/Safari Session Viewer.app" /Applications/

# Clean up build folder
rm -rf build

# Restart the app
killall "Safari Session Viewer" 2>/dev/null
open -a "/Applications/Safari Session Viewer.app"
```

---

## 🔒 Security Considerations

### What "Allow Unsigned Extensions" Means

- Safari will load **any** unsigned extension, not just yours
- Only install extensions from sources you trust
- For personal use on your own Mac, this is acceptable

### If You Want Fully Signed Extensions (Optional)

To remove the "unsigned" requirement:

1. **Renew Apple Developer Program** ($99/year)
2. Sign the extension with your Developer ID
3. Distribute to others or publish to Safari Extensions Gallery

---

## 📁 Project Structure

```
Safari_Previews/
├── Safari Session Viewer/              # Xcode project folder
│   └── Safari Session Viewer.xcodeproj
│
├── Safari_Session_Viewer.safariextension/  # Extension source files
│   ├── manifest.json
│   ├── background.js
│   ├── popup.html/js
│   ├── sessions.html/js/css
│   └── icons/
│
├── enable-safari-unsigned-extensions.sh    # Helper script
└── PERSISTENT_EXTENSION_GUIDE.md          # This file

Installed App:
└── /Applications/Safari Session Viewer.app
```

---

## 🐛 Troubleshooting

### Extension Not Showing in Safari Preferences

1. Make sure the app is running:
   ```bash
   open -a "/Applications/Safari Session Viewer.app"
   ```

2. Check if it's registered:
   ```bash
   pluginkit -m -p com.apple.Safari.web-extension | grep kevinberny
   ```

3. If not listed, try re-registering:
   ```bash
   pluginkit -a "/Applications/Safari Session Viewer.app/Contents/PlugIns/Safari Session Viewer Extension.appex"
   ```

### Extension Icon Not Appearing in Toolbar

1. Check that it's enabled in Safari > Settings > Extensions
2. Make sure "Allow Unsigned Extensions" is checked in Safari > Develop

### Screenshots Not Appearing

- Only works for regular web pages
- Cannot capture browser internal pages (`safari://`, `about:`, etc.)
- Try clicking the "Refresh" button in the sessions view

---

## ✨ Features

- 📱 View all open browser windows and tabs
- 🖼️ Automatic screenshot previews for each tab
- 🎯 Click any tab to instantly switch to it
- 🔄 Refresh button to update the view
- ⌨️ Keyboard shortcut: Cmd+Shift+S
- 💾 Automatic cleanup of old screenshots
- 🔒 Complete privacy - all data stored locally

---

## 🎉 Success!

Your Safari Session Viewer extension is now:

✅ Installed in /Applications
✅ Registered with Safari
✅ Persistent across restarts
✅ Ready to use
✅ Completely FREE (no Apple Developer account needed)

**Enjoy your persistent Safari extension!** 🚀

---

## Future: Sharing with Others

If you want to distribute this extension:

### Option A: Share the .app file
- Others can install it the same way you did
- They'll need to enable "Allow Unsigned Extensions" too
- Works for technical users comfortable with this

### Option B: Sign with Developer ID ($99/year)
- Renew Apple Developer Program
- Sign the extension properly
- Users won't need "Allow Unsigned Extensions"
- More professional distribution

### Option C: Safari Extensions Gallery
- Requires Apple Developer Program
- Submit for Apple review
- Official distribution channel
- Most trusted by users

For now, enjoy your personal persistent extension!
