# Session Viewer - Quick Reference

**One-page reference guide for common tasks**

---

## Browser Extension

### Installation

| Browser | URL | Steps |
|---------|-----|-------|
| Chrome | `chrome://extensions/` | Enable Developer mode → Load unpacked |
| Edge | `edge://extensions/` | Enable Developer mode → Load unpacked |
| Brave | `brave://extensions/` | Enable Developer mode → Load unpacked |
| Safari | Requires Xcode | Run `./install-xcode.sh` → Build in Xcode |

### Usage

| Action | Method |
|--------|--------|
| Open viewer | Click extension icon → "Show Windows Sessions" |
| Keyboard shortcut | `Cmd+Shift+S` (Mac) or `Ctrl+Shift+S` (Win/Linux) |
| Switch to tab | Click any tab card |
| Zoom preview | Hover over tab for 1+ seconds |
| Refresh all | Click "Refresh" button at top |
| Refresh window | Click "Refresh Window" for specific window |

### Troubleshooting

| Problem | Solution |
|---------|----------|
| No screenshots | Refresh the page, wait for tabs to load |
| Extension missing | Enable Developer mode, reload extension |
| Shortcut not working | Check `chrome://extensions/shortcuts` |
| Slow performance | Clear screenshots: `chrome.storage.local.clear()` in console |

---

## Python Tools

### Installation

```bash
# No dependencies required for Markdown output
python src/main.py

# For PDF output (optional):
pip install weasyprint markdown
```

### Common Commands

```bash
# Basic capture (Markdown only)
python src/main.py

# Generate PDF
python src/main.py --format pdf

# Multiple formats
python src/main.py --format markdown pdf json

# Custom output location
python src/main.py --output ~/Documents/my_session

# More parallel workers (faster)
python src/main.py --workers 10

# Longer timeout for slow pages
python src/main.py --timeout 60

# Verbose output
python src/main.py --verbose

# Everything combined
python src/main.py --format markdown pdf json --workers 8 --timeout 60 --output ~/Backup --verbose
```

### Command-Line Options

| Option | Default | Description |
|--------|---------|-------------|
| `--format` | `markdown` | Output format(s): `markdown`, `pdf`, `json` |
| `--output` | `output` | Output directory path |
| `--workers` | `5` | Number of parallel workers |
| `--timeout` | `30` | Timeout in seconds per page |
| `--verbose` | `false` | Enable detailed logging |

### Output Files

```
output/
├── safari_tabs_preview.md       # Main document
├── safari_tabs_preview.pdf      # PDF version
├── processing_summary.json      # Status summary
├── webarchives/                 # Web archives
│   └── w{window}_t{tab}.webarchive
└── thumbnails/                  # Screenshots
    └── w{window}_t{tab}.png
```

---

## Python API

### Quick Start

```python
from src.main import SafariTabCapture

# Basic usage
capturer = SafariTabCapture()
result = capturer.run(formats=['markdown'])

# Check success
if result['success']:
    print(f"Captured {result['successful']} tabs")
    print(f"Files: {result['output_files']}")
```

### Configuration

```python
capturer = SafariTabCapture(
    output_dir="my_output",   # Where to save files
    max_workers=10,           # Parallel processing
    timeout=60                # Per-page timeout
)
```

### Get Tabs Only (No Processing)

```python
capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

print(f"Timestamp: {tab_data['timestamp']}")
print(f"Total tabs: {len(tab_data['tabs'])}")

for tab in tab_data['tabs']:
    print(f"  Window {tab['windowNum']}, Tab {tab['tabNum']}")
    print(f"    {tab['title']}")
    print(f"    {tab['url']}")
```

### Custom Processing

```python
from src.webarchive_gen import WebarchiveGenerator

generator = WebarchiveGenerator(output_dir="output")

# Single tab
result = generator.process_tab(
    url="https://example.com",
    title="Example",
    window_num=1,
    tab_num=1
)

# Multiple tabs
tabs = [
    {'url': 'https://github.com', 'title': 'GitHub', 
     'windowNum': 1, 'tabNum': 1},
    {'url': 'https://stackoverflow.com', 'title': 'Stack Overflow',
     'windowNum': 1, 'tabNum': 2},
]

results = generator.process_tabs_parallel(tabs, max_workers=5)
```

### Generate Documents

```python
from src.document_gen import DocumentGenerator

doc_gen = DocumentGenerator(output_dir="output")

# Markdown
md_path = doc_gen.generate_markdown(
    results=results,
    timestamp="2025-11-19 14:30:00"
)

# PDF (requires weasyprint)
pdf_path = doc_gen.generate_pdf(md_path)

# JSON summary
json_path = doc_gen.generate_summary_json(
    results=results,
    timestamp="2025-11-19 14:30:00"
)
```

---

## Extension API

### Message Passing

```javascript
// Capture single tab
chrome.runtime.sendMessage({
  action: 'captureTab',
  tabId: 123
}, (response) => {
  console.log(response.screenshot); // Base64 PNG
});

// Batch capture
chrome.runtime.sendMessage({
  action: 'captureAllTabs',
  tabIds: [1, 2, 3, 4, 5]
}, (response) => {
  console.log(`Captured: ${response.captured}`);
  console.log(`Failed: ${response.failed}`);
});
```

### Storage Operations

```javascript
// Get screenshot
chrome.storage.local.get(`screenshot_123`, (result) => {
  const screenshot = result['screenshot_123'];
  // Use screenshot...
});

// Remove screenshot
chrome.storage.local.remove(`screenshot_123`);

// Clear all screenshots
chrome.storage.local.get(null, (items) => {
  const keys = Object.keys(items)
    .filter(k => k.startsWith('screenshot_'));
  chrome.storage.local.remove(keys);
});

// Get storage usage
chrome.storage.local.getBytesInUse(null, (bytes) => {
  console.log(`Storage: ${(bytes / 1024 / 1024).toFixed(2)} MB`);
});
```

### Tab Operations

```javascript
// Get all windows with tabs
const windows = await chrome.windows.getAll({ populate: true });

// Switch to tab
await chrome.tabs.update(tabId, { active: true });
await chrome.windows.update(windowId, { focused: true });

// Capture visible tab
const screenshot = await chrome.tabs.captureVisibleTab(windowId, {
  format: 'png'
});
```

---

## Useful Scripts

### Daily Backup

```bash
#!/bin/bash
# Save to: ~/bin/safari-backup.sh
# Make executable: chmod +x ~/bin/safari-backup.sh

DATE=$(date +"%Y-%m-%d")
BACKUP_DIR=~/Safari_Backups/$DATE

python ~/path/to/src/main.py \
  --format markdown pdf json \
  --output "$BACKUP_DIR" \
  --workers 8

echo "Backup saved to: $BACKUP_DIR"
```

### Filter by Domain

```python
#!/usr/bin/env python3
# Save to: filter_tabs.py

from src.main import SafariTabCapture
import sys

def filter_by_domain(domain):
    capturer = SafariTabCapture()
    data = capturer.get_safari_tabs()
    
    filtered = [t for t in data['tabs'] if domain in t['url']]
    
    print(f"Found {len(filtered)} tabs matching '{domain}':")
    for tab in filtered:
        print(f"  [{tab['windowNum']}-{tab['tabNum']}] {tab['title']}")
        print(f"    {tab['url']}")

if __name__ == "__main__":
    domain = sys.argv[1] if len(sys.argv) > 1 else "github.com"
    filter_by_domain(domain)
```

Usage:
```bash
python filter_tabs.py github.com
python filter_tabs.py stackoverflow.com
```

### Weekly Session Archive

```bash
#!/bin/bash
# Save to: ~/bin/weekly-archive.sh
# Add to crontab: 0 18 * * 5 ~/bin/weekly-archive.sh

WEEK=$(date +"%Y-W%V")
ARCHIVE_DIR=~/Archives/Safari/$WEEK

python ~/path/to/src/main.py \
  --format markdown pdf json \
  --output "$ARCHIVE_DIR" \
  --workers 10 \
  --timeout 60

# Compress
cd ~/Archives/Safari
tar -czf "$WEEK.tar.gz" "$WEEK/"

echo "Weekly archive: $WEEK.tar.gz"
```

---

## Keyboard Shortcuts

### In Sessions Viewer

| Key | Action |
|-----|--------|
| `Cmd/Ctrl + Shift + S` | Open sessions viewer |
| `F5` or `Cmd/Ctrl + R` | Refresh page (reload all tabs) |
| `Esc` | Close viewer |
| Click | Switch to tab |

### Changing Shortcuts

**Chrome/Edge:**
1. Go to `chrome://extensions/shortcuts`
2. Find "Safari Session Viewer"
3. Click edit icon
4. Press new key combination

**Safari:**
1. Safari → Preferences → Extensions
2. Select "Safari Session Viewer"
3. Modify keyboard shortcuts

---

## File Locations

### Browser Extension

```
Chrome_Session_Viewer/
├── manifest.json          # Extension config
├── popup.html/js          # Toolbar popup
├── sessions.html/js/css   # Main viewer
├── background.js          # Screenshot handler
└── icons/                 # Extension icons

Safari_Session_Viewer.safariextension/
└── [Same structure]

Safari Session Viewer/     # Xcode project
└── [Full app structure]
```

### Python Tools

```
src/
├── main.py               # CLI entry point
├── webarchive_gen.py     # Web archive creation
└── document_gen.py       # Document generation

scripts/
└── get_tabs_json.scpt    # Safari tab capture

output/                   # Default output location
├── webarchives/
├── thumbnails/
├── *.md
├── *.pdf
└── *.json
```

---

## Environment Requirements

### Browser Extension

| Requirement | Version |
|-------------|---------|
| Chrome | 88+ |
| Edge | 88+ |
| Brave | 1.20+ |
| Safari | 14+ (17+ recommended) |

### Python Tools

| Requirement | Version | Notes |
|-------------|---------|-------|
| macOS | 10.15+ | Required (uses macOS tools) |
| Python | 3.7+ | Built-in is fine |
| Safari | Any | Must be installed |
| weasyprint | 60.0+ | Optional (PDF only) |
| markdown | 3.5+ | Optional (PDF only) |

---

## Common Patterns

### Check Safari Tabs Without Processing

```bash
# Quick preview
osascript scripts/get_tabs_json.scpt | python -m json.tool
```

### Process Specific Windows

```python
from src.main import SafariTabCapture

capturer = SafariTabCapture()
data = capturer.get_safari_tabs()

# Filter to window 1 only
window_1_tabs = [t for t in data['tabs'] if t['windowNum'] == 1]

# Process
results = capturer.process_tabs(window_1_tabs)
capturer.generate_documents(results, data['timestamp'], ['markdown'])
```

### Custom Error Handling

```python
from src.main import SafariTabCapture

try:
    capturer = SafariTabCapture()
    result = capturer.run(formats=['markdown', 'pdf'])
    
    if result['success']:
        print("✓ Success!")
    else:
        print(f"✗ Error: {result['error']}")
        
except Exception as e:
    print(f"✗ Failed: {e}")
    # Send notification, log to file, etc.
```

---

## Support

- **Documentation**: [DOCUMENTATION.md](DOCUMENTATION.md)
- **Installation**: [INSTALL.md](INSTALL.md)
- **Quick Start**: [QUICK_START.md](QUICK_START.md)
- **Main README**: [README.md](README.md)

---

**Version:** 1.0  
**Last Updated:** 2025-11-19
