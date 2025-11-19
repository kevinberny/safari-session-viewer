# Session Viewer - Frequently Asked Questions (FAQ)

**Quick answers to common questions**

---

## General Questions

### What is Session Viewer?

Session Viewer is a dual-purpose tool:
1. **Browser Extension** (Chrome/Edge/Safari) - Displays all your open tabs across all windows with screenshot previews in a visual grid layout
2. **Python Tools** - Captures Safari tabs and generates documentation (Markdown/PDF) with web archives

### Do I need both the extension and Python tools?

No! They're independent:
- **Extension only**: Great for visual tab management and quick navigation
- **Python tools only**: Perfect for archiving/documenting sessions
- **Both**: Maximum functionality for research and productivity

### Is my data private?

**Yes, completely private:**
- Extension: All screenshots stored locally in your browser
- Python tools: All files saved to your local disk
- No data sent to external servers
- No analytics or tracking
- No internet connection required (except to load the pages initially)

### Which browsers are supported?

| Browser | Extension | Python Tools |
|---------|-----------|--------------|
| Chrome | ✅ Full support | ❌ N/A |
| Edge | ✅ Full support | ❌ N/A |
| Brave | ✅ Full support | ❌ N/A |
| Safari | ✅ Requires Xcode | ✅ Full support |
| Firefox | ⏳ Planned | ❌ N/A |

### Is this free?

Yes! Session Viewer is completely free and open-source under the MIT License.

---

## Installation Questions

### Do I need Xcode for the Chrome extension?

**No!** Xcode is only required for Safari. The Chrome/Edge extension works immediately:
1. Go to `chrome://extensions/`
2. Enable Developer mode
3. Load unpacked → Select `Chrome_Session_Viewer` folder
4. Done!

### How large is the Xcode download?

Xcode is approximately **13-14 GB**. This is why we recommend trying the Chrome/Edge version first to test functionality before committing to the Safari installation.

### Can I use the Python tools on Windows or Linux?

**No**, the Python tools require macOS because they use:
- Safari (macOS only)
- `webarchiver` (macOS system tool)
- `qlmanage` (macOS Quick Look)
- AppleScript (macOS automation)

However, the browser extension works on any platform!

### Do the Python tools require pip packages?

**Not for basic usage!** 

For Markdown output only:
```bash
python src/main.py  # No packages needed
```

For PDF output:
```bash
pip install weasyprint markdown
python src/main.py --format pdf
```

### Installation failed - what now?

**Browser Extension:**
```
1. Check Developer mode is enabled
2. Try a different browser
3. Look for errors in chrome://extensions/
4. Check browser console (F12)
```

**Python Tools:**
```
1. Verify you're on macOS
2. Grant Terminal permission to control Safari
3. Check Python version: python3 --version
4. Ensure Safari is installed
```

---

## Browser Extension Questions

### Where are screenshots stored?

Screenshots are stored in **browser local storage** (`chrome.storage.local` or Safari equivalent). They never leave your device.

**Storage location:**
- Chrome: `~/Library/Application Support/Google/Chrome/Default/Local Storage`
- Safari: Safari's sandboxed extension storage
- Not directly accessible as files (managed by browser)

### How much storage do screenshots use?

**Typical sizes:**
- Per screenshot: 100-500 KB (depends on page complexity)
- 100 tabs: ~10-50 MB
- Browser local storage limit: Usually 10 MB (can request more)

The extension automatically cleans up old screenshots when tabs close.

### Why aren't some tabs showing screenshots?

Screenshots **cannot** be captured for:
- ❌ Browser internal pages (`chrome://`, `about:`, `edge://`)
- ❌ Extension pages (`chrome-extension://`, `safari-web-extension://`)
- ❌ Web Store / Extensions Gallery
- ❌ Some protected content (DRM, banking sites)
- ❌ PDF viewer (sometimes)
- ✅ Regular web pages work fine

### Can I capture screenshots of incognito/private tabs?

**No**, for security reasons:
- Extensions can't access incognito tabs by default
- Even if enabled, screenshots could leak private browsing data
- This is a browser security feature, not a limitation of our extension

### How do I increase screenshot quality?

Currently, screenshot quality is controlled by the browser's `captureVisibleTab` API with PNG format (lossless). This provides high quality at the cost of storage space.

**To modify (advanced):**
1. Edit `background.js`
2. Find `chrome.tabs.captureVisibleTab`
3. Change to JPEG: `format: 'jpeg', quality: 90`

### Does the extension slow down my browser?

**Minimal impact** under normal use:
- Screenshot capture happens in background
- Batch processing with delays to prevent overload
- Automatic cleanup of old data
- Only captures when needed

**If experiencing slowdown:**
```javascript
// Clear all screenshots via console
chrome.storage.local.clear()
```

### Can I customize the appearance?

**Yes!** Edit `sessions.css`:

```css
/* Dark theme */
body {
  background: #1a1a1a;
  color: #ffffff;
}

/* Compact layout */
.tab-card {
  width: 150px;
}

/* Larger previews */
.tab-card {
  width: 400px;
}
```

### Can I export my session?

The browser extension displays tabs but doesn't export. Use the **Python tools** for exporting:

```bash
python src/main.py --format markdown pdf json
```

This creates:
- Markdown document
- PDF version
- JSON data
- Web archives
- Screenshot files

---

## Python Tools Questions

### Why do I need AppleScript?

AppleScript is macOS's native automation language. We use it to query Safari for all open tabs because:
- Safari doesn't provide a command-line API
- AppleScript has full Safari access
- It's built into macOS (no installation needed)
- More reliable than browser automation tools

### What are web archives?

**Web archives** (`.webarchive`) are Safari's native format for saving complete web pages:
- Contains HTML, CSS, JavaScript, images
- Can be opened in Safari offline
- Preserves the complete page as it appeared
- macOS-specific format

Created by the `webarchiver` command-line tool.

### Can I convert web archives to HTML?

**Yes**, several methods:

**Method 1: Safari**
```
1. Open .webarchive in Safari
2. File → Save As → Format: Page Source
```

**Method 2: Command-line (textutil)**
```bash
textutil -convert html w1_t1.webarchive
```

**Method 3: Python**
```python
import plistlib

with open('w1_t1.webarchive', 'rb') as f:
    plist = plistlib.load(f)
    html = plist['WebMainResource']['WebResourceData']
    
with open('output.html', 'wb') as f:
    f.write(html)
```

### Why is processing slow?

**Several factors:**
1. **Network speed**: Pages must load to capture
2. **Page complexity**: Heavy sites take longer
3. **Number of tabs**: More tabs = more time
4. **Parallel workers**: More workers = faster (but more resource intensive)

**Speed it up:**
```bash
# Use more workers (default: 5)
python src/main.py --workers 10

# Increase timeout for slow pages (default: 30s)
python src/main.py --timeout 60
```

### Can I process only certain tabs?

**Yes!** Use the Python API:

```python
from src.main import SafariTabCapture

capturer = SafariTabCapture()
data = capturer.get_safari_tabs()

# Filter by domain
github_tabs = [t for t in data['tabs'] if 'github.com' in t['url']]

# Process filtered tabs
results = capturer.process_tabs(github_tabs)
capturer.generate_documents(results, data['timestamp'], ['markdown'])
```

### What if a tab fails to process?

**The script continues** and processes remaining tabs. Failed tabs are noted in the output:

```
Processing 10 tabs...
✓ Tab 1: Success
✓ Tab 2: Success
✗ Tab 3: Timeout after 30s
✓ Tab 4: Success
...
```

All successful tabs are included in the final document, with failures noted.

### Can I schedule automatic captures?

**Yes!** Use cron (macOS/Linux):

```bash
# Edit crontab
crontab -e

# Add daily capture at 6 PM
0 18 * * * cd /path/to/project && /usr/bin/python3 src/main.py --output ~/Backups/$(date +\%Y-\%m-\%d)
```

Or create a script:
```bash
#!/bin/bash
# ~/bin/daily-safari-backup.sh

DATE=$(date +"%Y-%m-%d")
cd /path/to/project
python3 src/main.py --output ~/Backups/$DATE
```

### Can I capture tabs from other browsers?

Currently **Safari only** for Python tools because:
- Safari is deeply integrated with macOS
- AppleScript has excellent Safari support
- Other browsers would require different approaches

**Alternatives:**
- Chrome: Use the browser extension's functionality
- Firefox: Not currently supported

### PDF generation fails - why?

**Common reasons:**

**1. Missing dependencies:**
```bash
pip install weasyprint markdown
```

**2. Missing system libraries (macOS):**
```bash
brew install cairo pango gdk-pixbuf libffi
pip install weasyprint markdown
```

**3. Just skip PDF:**
```bash
python src/main.py --format markdown
```

Markdown output works perfectly without any dependencies!

---

## Usage Questions

### What's the recommended workflow?

**Option 1: Visual tab management (Extension)**
```
1. Install Chrome/Edge extension
2. Open many tabs across multiple windows
3. Press Cmd+Shift+S to view all tabs
4. Click any tab to switch to it
5. Use daily for quick navigation
```

**Option 2: Research documentation (Python)**
```
1. Do research session in Safari
2. Before closing tabs, run: python src/main.py
3. Get Markdown doc with all pages archived
4. Close Safari tabs
5. Review offline documentation later
```

**Option 3: Combined**
```
1. Use extension for daily productivity
2. Run Python tools weekly/monthly for archives
3. Keep historical record of research
```

### How do I handle 100+ tabs?

**Browser Extension:**
- Works fine with 100+ tabs
- May take a moment to capture all screenshots
- Scroll through the grid layout
- Use per-window refresh for faster updates

**Python Tools:**
```bash
# Increase workers and timeout
python src/main.py --workers 15 --timeout 60
```

Expected time: ~5-10 minutes for 100 tabs

### Can I share my session with others?

**Export with Python tools:**
```bash
python src/main.py --format pdf
# Share the PDF file
```

The PDF includes:
- Screenshots of all tabs
- Titles and URLs
- Links to original pages
- Organized by window

### Best practices for archiving?

```bash
# 1. Organized by date
python src/main.py --output ~/Archives/$(date +%Y-%m-%d)

# 2. Descriptive naming
python src/main.py --output ~/Archives/ProjectX-Research

# 3. Multiple formats
python src/main.py --format markdown pdf json

# 4. Regular backups
# Add to crontab for weekly archives

# 5. Clean up old archives
find ~/Archives -type d -mtime +90 -exec rm -rf {} \;
```

### How to search old archives?

**Search Markdown files:**
```bash
# Find all mentions of a topic
grep -r "machine learning" ~/Archives/*/safari_tabs_preview.md

# With context
grep -C 3 -r "machine learning" ~/Archives/
```

**Search URLs:**
```bash
# Find specific domain
grep -r "github.com" ~/Archives/*/safari_tabs_preview.md

# List all unique domains
grep -h "**URL:**" ~/Archives/*/*.md | sort | uniq
```

---

## Troubleshooting Questions

### Extension disappeared after browser restart

**Chrome/Edge:**
- Developer mode extensions may get disabled
- Re-enable Developer mode
- Reload the extension

**Safari:**
- Check Safari → Preferences → Extensions
- "Allow Unsigned Extensions" resets on restart
- Either re-enable or use Xcode-built version

### "Cannot read property of undefined" error

**In extension:**
1. Open browser console (F12)
2. Look for detailed error message
3. Try reloading the extension
4. Check for browser updates

**In Python:**
1. Run with `--verbose` flag
2. Check Python version: `python3 --version`
3. Verify all files present
4. Check file permissions

### Screenshot captures wrong tab

This can happen when:
- Multiple tabs change simultaneously
- Tab switches too quickly
- Browser is under heavy load

**Solution:**
```javascript
// In background.js, increase delay:
await new Promise(resolve => setTimeout(resolve, 200));  // Was 100
```

### Python script hangs

**Common causes:**

**1. Safari permission dialog:**
- Grant Terminal access to control Safari
- System Preferences → Security & Privacy → Automation

**2. Timeout too short:**
```bash
python src/main.py --timeout 60
```

**3. Deadlocked page:**
- Kill the script (Ctrl+C)
- Close problematic tab in Safari
- Run again

### Storage quota exceeded

**Browser extension:**
```javascript
// Clear old screenshots
chrome.storage.local.clear()

// Or increase quota in manifest.json (requires republishing)
"storage": {
  "managed_schema": "schema.json"
}
```

**Python tools:**
```bash
# Check disk space
df -h

# Clean old archives
rm -rf output/old_archives/
```

---

## Performance Questions

### How to optimize performance?

**Browser Extension:**
1. Close unused tabs
2. Clear old screenshots periodically
3. Use per-window refresh instead of full refresh
4. Limit number of open tabs

**Python Tools:**
1. Increase workers: `--workers 10`
2. Close other applications
3. Use SSD for output directory
4. Skip PDF generation if not needed

### Memory usage concerns?

**Browser Extension:**
- Screenshots in base64 string format
- Held in browser local storage (not RAM)
- Minimal memory impact
- Automatic cleanup on tab close

**Python Tools:**
- Parallel processing uses multiple threads
- Each worker holds one page in memory
- Typical usage: 500MB - 1GB
- Scales with `--workers` setting

### Can I run multiple captures simultaneously?

**Not recommended:**
- Python tools activate tabs to capture
- Multiple captures would conflict
- May cause incorrect screenshots
- Better to queue them:

```bash
python src/main.py --output ~/capture1 && \
python src/main.py --output ~/capture2 && \
python src/main.py --output ~/capture3
```

---

## Advanced Questions

### Can I integrate with other tools?

**Yes!** Python API is designed for integration:

```python
from src.main import SafariTabCapture

# Example: Send to Evernote
capturer = SafariTabCapture()
result = capturer.run(formats=['markdown'])

if result['success']:
    md_file = result['output_files']['markdown']
    # Send to Evernote API
    import evernote_api
    evernote_api.create_note(md_file)
```

### Can I modify the Markdown format?

**Yes!** Edit `src/document_gen.py`:

```python
# In generate_markdown method
# Customize the header
md_lines.append("# My Custom Title")
md_lines.append(f"Generated: {timestamp}")

# Add custom sections
md_lines.append("## Summary")
md_lines.append(f"Total tabs: {total_tabs}")

# Modify tab output format
md_lines.append(f"### {tab_num}. {title}")  # Numbered style
```

### Can I add custom metadata?

**Yes!** Extend the AppleScript:

```applescript
-- In get_tabs_json.scpt
-- Add custom field
tabDict's setObject:tabIsLoading forKey:"isLoading"
tabDict's setObject:tabIsAudible forKey:"isPlaying"

-- Then process in Python
for tab in tabs:
    if tab.get('isPlaying'):
        print(f"Tab is playing audio: {tab['title']}")
```

### How to contribute improvements?

**We welcome contributions!**

```bash
# 1. Fork repository
git clone https://github.com/yourusername/session-viewer.git

# 2. Create feature branch
git checkout -b feature/my-improvement

# 3. Make changes and test
# ... edit files ...

# 4. Commit and push
git commit -m "Add: My improvement"
git push origin feature/my-improvement

# 5. Create pull request on GitHub
```

---

## Still Have Questions?

### Documentation

- **Full Documentation**: [DOCUMENTATION.md](DOCUMENTATION.md)
- **Quick Reference**: [QUICK_REFERENCE.md](QUICK_REFERENCE.md)
- **Installation Guide**: [INSTALL.md](INSTALL.md)
- **Quick Start**: [QUICK_START.md](QUICK_START.md)

### Code Examples

- See `examples/` directory for practical scripts
- Check `DOCUMENTATION.md` for detailed API reference

### Common Issues

- See [Troubleshooting](#troubleshooting-questions) section above
- Check browser console for extension errors
- Run Python tools with `--verbose` for detailed output

---

**Last Updated:** 2025-11-19  
**Version:** 1.0
