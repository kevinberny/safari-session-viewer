# Safari Session Viewer - Quick Start (No Xcode Required)

## ⚠️ Important Note

Safari 15+ has made it more difficult to load unpacked WebExtensions directly. However, there are still ways to test and use the extension without Xcode.

## Option 1: Load in Safari (Development/Testing)

This works for personal use and testing. Note that Safari's restrictions vary by version.

### Step 1: Enable Safari Developer Features

1. Open Safari
2. Go to **Safari** > **Preferences** (or **Settings** on macOS Ventura+)
3. Click the **Advanced** tab
4. Check ✅ **"Show features for web development"** (or "Show Develop menu in menu bar" on older versions)

### Step 2: Enable Unsigned Extensions

1. In Safari menu bar, click **Develop**
2. Select **"Allow Unsigned Extensions"**
3. A warning dialog will appear - click **"Allow for One Day"** or similar
   - ⚠️ **Note**: This setting resets when you quit Safari
   - You'll need to re-enable it each time you restart Safari

### Step 3: Load the Extension

Safari's extension loading process varies by version:

#### Safari 17+ (macOS Sonoma and later):
Unfortunately, Safari 17+ requires extensions to be packaged as apps. See Option 2 below.

#### Safari 15-16 (macOS Monterey/Ventura):

1. Open Safari **Preferences** > **Extensions**
2. Look for a **"+"** button or **"Add Extension"** option at the bottom
3. If available, click it and navigate to:
   ```
   /Users/kevinberny/Projects/Safari_Previews/Safari_Session_Viewer.safariextension
   ```
4. Select the folder and click **"Select"**

If you don't see a "+" button, try:
1. Open **Safari** > **Preferences** > **Extensions**
2. Look for the extension in the list (it may auto-detect it)
3. Enable it with the checkbox

### Step 4: Use the Extension

Once loaded and enabled:
1. You should see the extension icon in Safari's toolbar
2. Click it and then click **"Show Windows Sessions"**
3. Or press **Cmd+Shift+S**

---

## Option 2: Install Full Xcode (For Permanent Installation)

If you want a permanent installation that doesn't require re-enabling each time:

### Download and Install Xcode

1. **From App Store** (Recommended):
   - Open the App Store app
   - Search for "Xcode"
   - Click "Get" or "Install"
   - Wait for download (~13-14GB) and installation

2. **From Apple Developer**:
   - Visit https://developer.apple.com/xcode/
   - Download the latest version

### Set Xcode as Active Developer Directory

After installing Xcode:

```bash
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
```

### Accept License

```bash
sudo xcodebuild -license accept
```

### Convert the Extension

```bash
cd /Users/kevinberny/Projects/Safari_Previews/Safari_Session_Viewer.safariextension
./convert-to-safari.sh
```

This will create an Xcode project that you can build and run.

---

## Option 3: Alternative - Use as Chrome Extension

Since the extension is built using WebExtensions API, you can also load it in Chrome/Edge for testing:

### For Chrome:

1. Open `chrome://extensions/`
2. Enable **"Developer mode"** (toggle in top-right)
3. Click **"Load unpacked"**
4. Select the `Safari_Session_Viewer.safariextension` folder
5. The extension will load immediately (no restart needed)

### For Edge:

1. Open `edge://extensions/`
2. Enable **"Developer mode"** (toggle on left)
3. Click **"Load unpacked"**
4. Select the `Safari_Session_Viewer.safariextension` folder

**Note**: In Chrome/Edge, you need to change `browser` to `chrome` in the JavaScript files. I can help you create a Chrome-compatible version if needed.

---

## Troubleshooting

### "Allow Unsigned Extensions" is greyed out

- Make sure you enabled "Show features for web development" in Advanced preferences
- Restart Safari and try again

### Extension doesn't appear after loading

- Safari 17+ requires signed extensions or Xcode-built apps
- Try Option 2 (Xcode) or Option 3 (Chrome/Edge)
- Check Safari's Console (Develop > Show JavaScript Console) for errors

### Screenshots not working

- Screenshots only work for regular web pages
- Cannot capture Safari internal pages or restricted URLs
- Make sure the extension has proper permissions

### Which Safari version do I have?

Open Safari and go to **Safari** > **About Safari** to see your version.

- **Safari 17+**: Requires Xcode method (Option 2)
- **Safari 15-16**: May work with Option 1
- **Safari 14 or older**: Should work with Option 1

---

## Checking Your Safari Version

```bash
# Run this command to check Safari version
/Applications/Safari.app/Contents/MacOS/Safari --version
```

Or click **Safari** > **About Safari** in the menu.

---

## Next Steps

1. Try **Option 1** first if you're on Safari 15-16
2. If that doesn't work, consider **Option 3** (Chrome/Edge) for testing
3. If you need permanent Safari installation, go with **Option 2** (Xcode)

Need help? Check the detailed README.md in the extension directory.
