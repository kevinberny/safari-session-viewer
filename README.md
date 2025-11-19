# Session Viewer Extensions

Browser extensions that display all open windows and tabs with preview images, replicating the "Show Windows Sessions" feature from Tab Suspender for Chrome.

## 🚨 Important: Safari 26 Compatibility

You're running **Safari 26.0.1**, which requires extensions to be built through Xcode. You have two options:

---

## ⚡ Option 1: Try in Chrome/Edge First (RECOMMENDED - No Xcode Required!)

**Best for**: Testing the extension immediately without a large download

The `Chrome_Session_Viewer` folder contains a ready-to-use version for Chrome or Edge.

### Quick Install - Chrome:
```
1. Open: chrome://extensions/
2. Enable "Developer mode" (top-right toggle)
3. Click "Load unpacked"
4. Select folder: Chrome_Session_Viewer
5. Done! Click the extension icon
```

### Quick Install - Edge:
```
1. Open: edge://extensions/
2. Enable "Developer mode" (left toggle)
3. Click "Load unpacked"
4. Select folder: Chrome_Session_Viewer
5. Done! Click the extension icon
```

**Benefits**:
- Works immediately (no downloads required)
- Test all features before committing to Safari installation
- Identical functionality to Safari version
- No 13GB Xcode download needed

📖 **See**: `Chrome_Session_Viewer/README.md` for full instructions

---

## 🍎 Option 2: Install for Safari (Requires Xcode)

**Best for**: If you specifically need this in Safari and can download Xcode (~13-14GB)

### Step 1: Install Xcode

**Easiest method**: Run this helper script
```bash
./install-xcode.sh
```

This will:
- Check if Xcode is installed
- Open App Store to Xcode if not installed
- Configure Xcode after installation
- Convert the extension automatically

**Or manually**:
1. Open Mac App Store
2. Search for "Xcode"
3. Click Install (~13-14GB download)
4. After installation, run `./install-xcode.sh`

### Step 2: Convert and Build

After Xcode is installed:
```bash
cd Safari_Session_Viewer.safariextension
./convert-to-safari.sh
```

This creates an Xcode project. Then:
1. Open the generated project in Xcode
2. Click "Run" (or press Cmd+R)
3. Enable the extension in Safari Preferences > Extensions

📖 **See**: `Safari_Session_Viewer.safariextension/README.md` for details

---

## 📁 Project Structure

```
Safari_Previews/
├── Chrome_Session_Viewer/           ← Chrome/Edge version (ready to use!)
│   ├── INSTALL.txt
│   ├── README.md
│   └── [extension files]
│
├── Safari_Session_Viewer.safariextension/   ← Safari version (needs Xcode)
│   ├── convert-to-safari.sh
│   ├── README.md
│   └── [extension files]
│
├── README.md                        ← This file
├── QUICK_START.md                   ← Detailed guide for both methods
└── install-xcode.sh                 ← Xcode installation helper
```

---

## ✨ Features (All Versions)

- 📱 View all open browser windows and tabs
- 🖼️ Automatic screenshot previews for each tab
- 🎯 Click any tab to instantly switch to it
- 🔄 Refresh button to update the view
- ⌨️ Keyboard shortcut: Cmd+Shift+S (Mac) or Ctrl+Shift+S (Windows)
- 💾 Automatic cleanup of old screenshots
- 🔒 Complete privacy - all data stored locally

---

## 🎯 Recommended Approach

**For most users:**

1. **Try Chrome/Edge first** (5 minutes)
   - No downloads required
   - Test the extension immediately
   - Make sure it meets your needs

2. **Then decide on Safari** (if needed)
   - If you love it and want it in Safari, install Xcode
   - If Chrome/Edge works fine, skip the 13GB download

---

## 📚 Documentation

- **📖 Comprehensive Documentation**: See [DOCUMENTATION.md](DOCUMENTATION.md) - Complete guide with examples, API reference, and troubleshooting
- **⚡ Quick Reference**: See [QUICK_REFERENCE.md](QUICK_REFERENCE.md) - Quick commands and common tasks
- **💡 Usage Examples**: See [USAGE_EXAMPLES.md](USAGE_EXAMPLES.md) - Real-world scenarios and use cases
- **📝 Example Scripts**: See [examples/](examples/) - Ready-to-use scripts you can customize
- **Chrome/Edge**: See `Chrome_Session_Viewer/README.md`
- **Safari**: See `Safari_Session_Viewer.safariextension/README.md`
- **Detailed Guide**: See `QUICK_START.md`
- **Xcode Help**: Run `./install-xcode.sh`

---

## 🆘 Need Help?

### Chrome/Edge isn't working
- Make sure "Developer mode" is enabled
- Check browser console for errors
- See `Chrome_Session_Viewer/README.md` troubleshooting section

### Safari conversion failing
- Make sure Xcode is fully installed (not just Command Line Tools)
- Run: `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`
- Accept license: `sudo xcodebuild -license accept`

### Screenshots not showing
- Only works for regular web pages
- Cannot capture browser internal pages (chrome://, about:, etc.)
- Try refreshing the sessions page after tabs load

---

## 🎉 Quick Start

**Right now, without any setup:**

1. Open Chrome or Edge
2. Go to extensions page (see paths above)
3. Enable Developer mode
4. Load `Chrome_Session_Viewer` folder
5. Click extension icon → Show Windows Sessions

That's it! You can test the full functionality immediately.

---

## Credits

Inspired by [Tab Suspender for Chrome](https://github.com/sergey-drpa/Tab-Suspender).

## License

MIT License - Free to use and modify.
