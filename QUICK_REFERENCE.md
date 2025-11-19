# Quick Reference Guide

## Browser Extensions

### Chrome/Edge - Quick Install
```bash
1. chrome://extensions/ (or edge://extensions/)
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select Chrome_Session_Viewer folder
```

### Safari - Quick Install
```bash
./install-xcode.sh                    # Install Xcode
cd Safari_Session_Viewer.safariextension
./convert-to-safari.sh                # Convert to Xcode project
# Then build in Xcode (Cmd+R)
```

### Usage
- **Open:** Click extension icon → "Show Windows Sessions"
- **Shortcut:** `Cmd+Shift+S` (Mac) or `Ctrl+Shift+S` (Windows/Linux)
- **Click tab:** Switch to that tab
- **Refresh:** Update view with current tabs

---

## Python Tools

### Installation
```bash
# Basic (Markdown only - no packages needed)
# OR
pip install -r requirements.txt      # For PDF support
```

### Basic Usage
```bash
# Generate Markdown from Safari tabs
python3 src/main.py

# Generate PDF
python3 src/main.py --format pdf

# Custom output directory
python3 src/main.py --output ~/Documents/archives

# More workers for faster processing
python3 src/main.py --workers 10

# Increase timeout for slow pages
python3 src/main.py --timeout 60
```

### Output Files
```
output/
├── webarchives/          # .webarchive files
├── thumbnails/           # .png preview images
└── safari_tabs_preview.md # Main document
```

---

## Common Commands

### Test Installation
```bash
python3 test_demo.py
```

### Get Safari Tabs (AppleScript)
```bash
osascript scripts/get_tabs_json.scpt
```

### Generate All Formats
```bash
python3 src/main.py --format markdown pdf json
```

### Verbose Logging
```bash
python3 src/main.py --verbose
```

---

## Troubleshooting Quick Fixes

### Extension not appearing
- Enable Developer mode
- Reload extension
- Check browser console (F12)

### Screenshots not showing
- Only works for regular web pages
- Cannot capture browser internal pages
- Try refreshing session viewer

### Python script fails
- Make sure Safari is running
- Check AppleScript permissions
- Verify output directory permissions

### PDF generation fails
```bash
pip install weasyprint markdown
```

---

## File Locations

| Component | Location |
|-----------|----------|
| Chrome Extension | `Chrome_Session_Viewer/` |
| Safari Extension | `Safari_Session_Viewer.safariextension/` |
| Python Scripts | `src/` |
| AppleScript | `scripts/` |
| Output | `output/` (created at runtime) |

---

## Keyboard Shortcuts

| Action | Mac | Windows/Linux |
|--------|-----|---------------|
| Open Session Viewer | `Cmd+Shift+S` | `Ctrl+Shift+S` |
| Refresh View | Click refresh button | Click refresh button |

---

## API Quick Reference

### Python Classes

**SafariTabCapture**
```python
from src.main import SafariTabCapture
capturer = SafariTabCapture(output_dir="output")
result = capturer.run(formats=['markdown'])
```

**WebarchiveGenerator**
```python
from src.webarchive_gen import WebarchiveGenerator
gen = WebarchiveGenerator()
results = gen.process_tabs_parallel(tabs, max_workers=5)
```

**DocumentGenerator**
```python
from src.document_gen import DocumentGenerator
doc = DocumentGenerator()
md_path = doc.generate_markdown(results, timestamp)
```

---

## Examples

### Daily Archive Script
```bash
#!/bin/bash
DATE=$(date +%Y%m%d)
python3 src/main.py --format markdown pdf --output ~/Documents/archives/$DATE
```

### Process Specific Tabs
```python
from src.main import SafariTabCapture
from src.webarchive_gen import WebarchiveGenerator

capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

# Filter tabs
github_tabs = [t for t in tab_data['tabs'] if 'github.com' in t['url']]

# Process
gen = WebarchiveGenerator()
results = gen.process_tabs_parallel(github_tabs)
```

---

For detailed documentation, see [DOCUMENTATION.md](DOCUMENTATION.md)
