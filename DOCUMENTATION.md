# Session Viewer - Comprehensive Documentation

## Table of Contents

1. [Overview](#overview)
2. [Browser Extensions](#browser-extensions)
   - [Chrome/Edge Extension](#chromeedge-extension)
   - [Safari Extension](#safari-extension)
3. [Python Tools](#python-tools)
   - [Installation](#installation)
   - [Usage](#usage)
   - [API Reference](#api-reference)
4. [Examples](#examples)
5. [Troubleshooting](#troubleshooting)
6. [Development](#development)

---

## Overview

Session Viewer is a comprehensive solution for viewing and managing browser sessions. It consists of:

- **Browser Extensions**: Display all open windows and tabs with preview images
- **Python Tools**: Capture Safari tabs and generate web archives, thumbnails, and documents

### Key Features

- 📱 View all open browser windows and tabs in one place
- 🖼️ Automatic screenshot/preview capture for each tab
- 🎯 Click any tab to instantly switch to it
- 📄 Generate web archives and thumbnails from Safari tabs
- 📝 Create Markdown/PDF documents from tab captures
- 🔒 Complete privacy - all data stored locally
- ⌨️ Keyboard shortcuts for quick access

---

## Browser Extensions

### Chrome/Edge Extension

#### Installation

**For Google Chrome:**

1. Open Chrome and navigate to: `chrome://extensions/`
2. Enable **"Developer mode"** (toggle in top-right corner)
3. Click **"Load unpacked"**
4. Select the `Chrome_Session_Viewer` folder
5. The extension is now installed! 🎉

**For Microsoft Edge:**

1. Open Edge and navigate to: `edge://extensions/`
2. Enable **"Developer mode"** (toggle on the left side)
3. Click **"Load unpacked"**
4. Select the `Chrome_Session_Viewer` folder
5. The extension is now installed! 🎉

#### Usage

**Opening the Session Viewer:**

- Click the extension icon in your browser toolbar
- Click **"Show Windows Sessions"** button
- Or use keyboard shortcut: **Ctrl+Shift+S** (Windows/Linux) or **Cmd+Shift+S** (Mac)

**Features:**

- View all open windows and tabs
- See preview screenshots for each tab
- Click any tab card to switch to that tab
- Hover over a tab for 1 second to see a zoomed preview
- Click the Refresh button to update the view

**Example Workflow:**

```
1. Open multiple tabs across different windows
2. Click extension icon → "Show Windows Sessions"
3. Browse all your tabs visually
4. Click any tab preview to navigate to it
5. Use Refresh button to update after opening new tabs
```

#### Technical Details

**Permissions:**
- `tabs` - Enumerate and access tab information
- `storage` - Store screenshots locally
- `<all_urls>` - Capture screenshots of web pages

**Files:**
- `manifest.json` - Extension configuration
- `popup.html/js` - Toolbar popup UI
- `sessions.html/js/css` - Main sessions viewer page
- `background.js` - Background service worker for screenshot capture

---

### Safari Extension

#### Installation

**Option 1: Quick Test in Chrome/Edge (Recommended First)**

Before installing in Safari (which requires Xcode), test the extension in Chrome or Edge using the `Chrome_Session_Viewer` folder. This allows you to verify functionality without downloading Xcode (~13-14GB).

**Option 2: Install for Safari (Requires Xcode)**

**Step 1: Install Xcode**

Run the helper script:
```bash
./install-xcode.sh
```

This will:
- Check if Xcode is installed
- Open App Store to Xcode if not installed
- Configure Xcode after installation
- Convert the extension automatically

**Or manually:**
1. Open Mac App Store
2. Search for "Xcode"
3. Click Install (~13-14GB download)
4. After installation, run:
   ```bash
   sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
   sudo xcodebuild -license accept
   ```

**Step 2: Convert and Build**

After Xcode is installed:
```bash
cd Safari_Session_Viewer.safariextension
./convert-to-safari.sh
```

This creates an Xcode project. Then:
1. Open the generated project in Xcode
2. Click "Run" (or press Cmd+R)
3. Enable the extension in Safari Preferences > Extensions

#### Usage

**Opening the Session Viewer:**

- Click the Safari Session Viewer icon in Safari's toolbar
- Or press **Cmd+Shift+S**
- Or click the toolbar icon to open popup, then click "Show Windows Sessions"

**Features:**

Same as Chrome/Edge extension:
- View all open Safari windows and tabs
- Preview screenshots for each tab
- Click any tab card to switch to it
- Hover for zoomed preview
- Refresh button to update view

#### Troubleshooting

**Extension doesn't appear:**
- Make sure extension is enabled in Safari Preferences > Extensions
- Try restarting Safari
- Check that Xcode project was built successfully

**Screenshots not showing:**
- Screenshots only work for regular web pages
- Cannot capture Safari internal pages (`about:`, `safari-web-extension://`)
- Try refreshing the session viewer after tabs have loaded

---

## Python Tools

### Installation

#### Prerequisites

- macOS (required for Safari integration and native tools)
- Python 3.7 or higher
- Safari browser

#### Install Dependencies

**Basic Installation (Markdown output only):**
```bash
# No additional packages required!
```

**Full Installation (including PDF generation):**
```bash
pip install -r requirements.txt
```

This installs:
- `weasyprint>=60.0` - PDF generation
- `markdown>=3.5.0` - Markdown processing

#### Verify Installation

```bash
python3 test_demo.py
```

This will test the system with sample URLs and generate output in the `output/` directory.

### Usage

#### Basic Usage

**Generate Markdown document from Safari tabs:**
```bash
python3 src/main.py
```

This will:
1. Capture all open Safari tabs using AppleScript
2. Create web archives for each tab
3. Generate thumbnails from web archives
4. Create a Markdown document with previews

**Output:**
- `output/webarchives/` - Web archive files (.webarchive)
- `output/thumbnails/` - Preview images (.png)
- `output/safari_tabs_preview.md` - Main document

#### Advanced Usage

**Generate PDF:**
```bash
python3 src/main.py --format pdf
```

**Generate multiple formats:**
```bash
python3 src/main.py --format markdown pdf json
```

**Custom output directory:**
```bash
python3 src/main.py --output ~/Documents/safari_captures
```

**Adjust parallel processing:**
```bash
python3 src/main.py --workers 10
```

**Increase timeout for slow-loading pages:**
```bash
python3 src/main.py --timeout 60
```

**Verbose logging:**
```bash
python3 src/main.py --verbose
```

#### Command-Line Options

```
usage: main.py [-h] [--format {markdown,pdf,json} [{markdown,pdf,json} ...]]
               [--output OUTPUT] [--workers WORKERS] [--timeout TIMEOUT]
               [--verbose]

Capture Safari tabs with web previews and generate documents

optional arguments:
  -h, --help            show this help message and exit
  --format {markdown,pdf,json} [{markdown,pdf,json} ...]
                        Output format(s) (default: markdown)
  --output OUTPUT       Output directory (default: output)
  --workers WORKERS     Maximum parallel workers (default: 5)
  --timeout TIMEOUT     Timeout for webarchive creation in seconds (default: 30)
  --verbose             Enable verbose logging
```

#### Examples

**Example 1: Quick capture with default settings**
```bash
python3 src/main.py
```

**Example 2: Generate PDF report**
```bash
python3 src/main.py --format pdf --output ~/Desktop/reports
```

**Example 3: Process many tabs quickly**
```bash
python3 src/main.py --workers 15 --timeout 45
```

**Example 4: Generate all formats**
```bash
python3 src/main.py --format markdown pdf json --output captures/$(date +%Y%m%d)
```

### API Reference

#### SafariTabCapture

Main orchestrator class for Safari tab capture and preview generation.

**Initialization:**
```python
from src.main import SafariTabCapture

capturer = SafariTabCapture(
    output_dir="output",      # Output directory
    max_workers=5,            # Parallel workers
    timeout=30                # Timeout in seconds
)
```

**Methods:**

**`get_safari_tabs() -> Dict`**
- Gets all Safari tabs using AppleScript
- Returns: Dict with `timestamp` and `tabs` list
- Raises: `RuntimeError` if AppleScript execution fails

**`process_tabs(tabs: List[Dict]) -> List[Dict]`**
- Processes tabs to create webarchives and thumbnails
- Args: List of tab dicts from AppleScript
- Returns: List of processing results

**`generate_documents(results, timestamp, formats=['markdown']) -> Dict[str, str]`**
- Generates output documents
- Args:
  - `results`: Processing results
  - `timestamp`: Capture timestamp
  - `formats`: List of formats ('markdown', 'pdf', 'json')
- Returns: Dict mapping format to output file path

**`run(formats=['markdown']) -> Dict`**
- Runs the complete capture pipeline
- Returns: Dict with status and output file paths

**Example:**
```python
from src.main import SafariTabCapture

capturer = SafariTabCapture(output_dir="my_output")
result = capturer.run(formats=['markdown', 'pdf'])

if result['success']:
    print(f"Generated {result['total_tabs']} tabs")
    print(f"Files: {result['output_files']}")
```

#### WebarchiveGenerator

Creates web archives and thumbnails using macOS native tools.

**Initialization:**
```python
from src.webarchive_gen import WebarchiveGenerator

generator = WebarchiveGenerator(
    output_dir="output",
    timeout=30
)
```

**Methods:**

**`create_webarchive(url: str, output_name: str) -> Dict`**
- Creates a web archive from a URL
- Returns: Dict with `success`, `path`, `error`

**`generate_thumbnail(webarchive_path: str, output_name: str, size: int = 1920) -> Dict`**
- Generates thumbnail from webarchive
- Returns: Dict with `success`, `path`, `error`

**`process_tab(url, title, window_num, tab_num) -> Dict`**
- Processes a single tab: creates webarchive and thumbnail
- Returns: Dict with processing results

**`process_tabs_parallel(tabs: list, max_workers: int = 5) -> list`**
- Processes multiple tabs in parallel
- Returns: List of processing results

**Example:**
```python
from src.webarchive_gen import WebarchiveGenerator

generator = WebarchiveGenerator()

tabs = [
    {
        'url': 'https://example.com',
        'title': 'Example',
        'windowNum': 1,
        'tabNum': 1
    }
]

results = generator.process_tabs_parallel(tabs, max_workers=3)
```

#### DocumentGenerator

Generates Markdown and PDF documents from tab processing results.

**Initialization:**
```python
from src.document_gen import DocumentGenerator

generator = DocumentGenerator(output_dir="output")
```

**Methods:**

**`generate_markdown(results, timestamp, output_filename="safari_tabs_preview.md", embed_images=False) -> str`**
- Generates Markdown document
- Returns: Path to generated Markdown file

**`generate_pdf(markdown_path, output_filename="safari_tabs_preview.pdf") -> str`**
- Generates PDF from Markdown file
- Requires: `weasyprint` and `markdown` packages
- Returns: Path to generated PDF file

**`generate_summary_json(results, timestamp, output_filename="processing_summary.json") -> str`**
- Generates JSON summary
- Returns: Path to generated JSON file

**Example:**
```python
from src.document_gen import DocumentGenerator

generator = DocumentGenerator(output_dir="output")

results = [...]  # Processing results
timestamp = "2025-01-15 10:30:00"

md_path = generator.generate_markdown(results, timestamp)
pdf_path = generator.generate_pdf(md_path)
json_path = generator.generate_summary_json(results, timestamp)
```

---

## Examples

### Example 1: Browser Extension Workflow

**Scenario:** You have 20+ tabs open across multiple windows and need to find a specific tab.

**Steps:**
1. Click the Session Viewer extension icon
2. Click "Show Windows Sessions"
3. Browse through visual previews of all tabs
4. Click the tab you're looking for
5. Instantly navigate to that tab

**Benefits:**
- Visual search is faster than reading tab titles
- See content previews before switching
- Organize tabs across windows

### Example 2: Python Script - Daily Tab Archive

**Scenario:** Archive all your Safari tabs at the end of each day.

**Create a script:**
```bash
#!/bin/bash
# daily_archive.sh

DATE=$(date +%Y%m%d)
OUTPUT_DIR="$HOME/Documents/safari_archives/$DATE"

python3 src/main.py \
    --format markdown pdf \
    --output "$OUTPUT_DIR" \
    --workers 10 \
    --timeout 45

echo "Archived tabs saved to: $OUTPUT_DIR"
```

**Schedule with cron:**
```bash
# Run daily at 6 PM
0 18 * * * /path/to/daily_archive.sh
```

### Example 3: Python Script - Custom Processing

**Scenario:** Process specific tabs programmatically.

**Python script:**
```python
#!/usr/bin/env python3
from src.main import SafariTabCapture
from src.webarchive_gen import WebarchiveGenerator
from src.document_gen import DocumentGenerator

# Get all tabs
capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

# Filter tabs (e.g., only GitHub tabs)
github_tabs = [
    tab for tab in tab_data['tabs']
    if 'github.com' in tab['url']
]

# Process filtered tabs
generator = WebarchiveGenerator()
results = generator.process_tabs_parallel(github_tabs)

# Generate document
doc_gen = DocumentGenerator()
md_path = doc_gen.generate_markdown(
    results,
    tab_data['timestamp'],
    output_filename="github_tabs.md"
)

print(f"Generated: {md_path}")
```

### Example 4: Integration with Other Tools

**Scenario:** Send tab archive to a note-taking app.

```bash
#!/bin/bash
# archive_and_import.sh

# Generate archive
python3 src/main.py --format markdown --output /tmp/safari_tabs

# Import to Obsidian (example)
cp /tmp/safari_tabs/safari_tabs_preview.md \
   "$HOME/Documents/Obsidian/Safari Archives/$(date +%Y%m%d).md"

# Or import to Notion, Bear, etc.
```

### Example 5: Batch Processing Multiple Sessions

**Scenario:** Archive tabs from multiple Safari windows separately.

```python
#!/usr/bin/env python3
from src.main import SafariTabCapture
from src.webarchive_gen import WebarchiveGenerator
from src.document_gen import DocumentGenerator
from collections import defaultdict

capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

# Group tabs by window
windows = defaultdict(list)
for tab in tab_data['tabs']:
    windows[tab['windowNum']].append(tab)

# Process each window separately
generator = WebarchiveGenerator()
doc_gen = DocumentGenerator()

for window_num, tabs in windows.items():
    print(f"Processing Window {window_num}...")
    results = generator.process_tabs_parallel(tabs)
    
    md_path = doc_gen.generate_markdown(
        results,
        tab_data['timestamp'],
        output_filename=f"window_{window_num}.md"
    )
    print(f"  Generated: {md_path}")
```

---

## Troubleshooting

### Browser Extensions

#### Extension doesn't appear after loading

**Chrome/Edge:**
- Make sure "Developer mode" is enabled
- Try reloading the extension (click refresh icon)
- Check browser console for errors (F12 → Console)

**Safari:**
- Verify extension is enabled in Safari Preferences > Extensions
- Restart Safari
- Check that Xcode project built successfully

#### Screenshots not showing

**Common causes:**
- Screenshots only work for regular web pages
- Cannot capture:
  - Browser internal pages (`chrome://`, `edge://`, `about:`)
  - Extension pages (`chrome-extension://`, `safari-web-extension://`)
  - Chrome Web Store / Edge Add-ons pages
  - Some protected/restricted pages
  - PDF viewer (in some cases)

**Solutions:**
- Try refreshing the session viewer after tabs have loaded
- Check browser console for permission errors
- Verify extension has `<all_urls>` permission

#### Keyboard shortcut not working

**Chrome/Edge:**
- Go to `chrome://extensions/shortcuts` (or `edge://extensions/shortcuts`)
- Find "Safari Session Viewer"
- Verify shortcut is set to `Ctrl+Shift+S` (or `Cmd+Shift+S` on Mac)
- Make sure no other extension is using the same shortcut

**Safari:**
- Go to Safari > Preferences > Extensions
- Click on Safari Session Viewer
- Check keyboard shortcut assignment
- Ensure no conflicts with system shortcuts

### Python Tools

#### AppleScript execution fails

**Error:** `RuntimeError: AppleScript failed`

**Solutions:**
- Make sure Safari is running
- Grant Terminal/iTerm permission to control Safari:
  - System Preferences > Security & Privacy > Privacy > Accessibility
  - Add Terminal/iTerm to allowed apps
- Try running manually:
  ```bash
  osascript scripts/get_tabs_json.scpt
  ```

#### Webarchive creation fails

**Error:** `webarchiver: command not found`

**Solutions:**
- `webarchiver` is a macOS command-line tool
- Should be available on macOS 10.15+
- If missing, update macOS or install Xcode Command Line Tools:
  ```bash
  xcode-select --install
  ```

#### Thumbnail generation fails

**Error:** `qlmanage: command not found`

**Solutions:**
- `qlmanage` is part of macOS Quick Look
- Should be available on all macOS versions
- If missing, reinstall macOS or check system integrity

#### PDF generation fails

**Error:** `ImportError: weasyprint not installed`

**Solutions:**
```bash
pip install weasyprint markdown
```

**Note:** PDF generation is optional. Markdown output works without these packages.

#### Timeout errors

**Error:** `Timeout after 30s`

**Solutions:**
- Increase timeout:
  ```bash
  python3 src/main.py --timeout 60
  ```
- Some pages may be slow to load
- Check if URLs are accessible
- Consider filtering out problematic URLs

#### Permission errors

**Error:** Permission denied when writing files

**Solutions:**
- Check write permissions for output directory
- Use absolute paths:
  ```bash
  python3 src/main.py --output ~/Documents/safari_captures
  ```
- Create directory first:
  ```bash
  mkdir -p ~/Documents/safari_captures
  ```

### General Issues

#### No tabs found

**Browser Extension:**
- Make sure you have tabs open
- Try refreshing the session viewer
- Check browser console for errors

**Python Script:**
- Ensure Safari is running
- Make sure Safari has open tabs
- Check AppleScript permissions

#### Performance issues

**Browser Extension:**
- Too many tabs may slow down screenshot capture
- Extension automatically limits concurrent captures
- Try closing unused tabs

**Python Script:**
- Reduce number of parallel workers:
  ```bash
  python3 src/main.py --workers 3
  ```
- Process tabs in smaller batches
- Increase timeout for slow pages

---

## Development

### Project Structure

```
.
├── Chrome_Session_Viewer/          # Chrome/Edge extension
│   ├── manifest.json
│   ├── popup.html/js
│   ├── sessions.html/js/css
│   ├── background.js
│   └── icons/
│
├── Safari_Session_Viewer.safariextension/  # Safari extension
│   ├── manifest.json
│   ├── popup.html/js
│   ├── sessions.html/js/css
│   ├── background.js
│   └── convert-to-safari.sh
│
├── Safari Session Viewer/           # Xcode project (generated)
│   └── Safari Session Viewer.xcodeproj/
│
├── src/                             # Python tools
│   ├── main.py                      # Main orchestration
│   ├── webarchive_gen.py            # Web archive generation
│   └── document_gen.py              # Document generation
│
├── scripts/                         # AppleScript utilities
│   ├── get_tabs_json.scpt           # Get Safari tabs
│   └── main.scpt
│
├── output/                          # Generated output (created at runtime)
│   ├── webarchives/
│   ├── thumbnails/
│   └── safari_tabs_preview.md
│
├── requirements.txt                 # Python dependencies
├── README.md                        # Main README
├── DOCUMENTATION.md                 # This file
└── install-xcode.sh                 # Xcode installation helper
```

### Modifying Browser Extensions

**Chrome/Edge:**
1. Edit files in `Chrome_Session_Viewer/`
2. Go to `chrome://extensions/` (or `edge://extensions/`)
3. Click refresh icon on extension card
4. Refresh sessions page to see changes

**Safari:**
1. Edit files in `Safari_Session_Viewer.safariextension/`
2. Rebuild in Xcode (Cmd+R)
3. Reload extension in Safari Preferences

### Modifying Python Tools

**Development workflow:**
1. Edit Python files in `src/`
2. Test with:
   ```bash
   python3 test_demo.py
   ```
3. Run main script:
   ```bash
   python3 src/main.py --verbose
   ```

**Adding new output formats:**
1. Add format to `DocumentGenerator` class
2. Update `generate_documents()` method
3. Add format option to CLI parser

### Testing

**Browser Extensions:**
- Test in Chrome/Edge first (faster iteration)
- Use browser DevTools to debug
- Check console for errors

**Python Tools:**
```bash
# Run demo test
python3 test_demo.py

# Run with verbose logging
python3 src/main.py --verbose

# Test individual modules
python3 -c "from src.webarchive_gen import WebarchiveGenerator; print('OK')"
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Make changes
4. Test thoroughly
5. Submit a pull request

### License

MIT License - Free to use and modify.

---

## Additional Resources

- **Chrome Extension API**: https://developer.chrome.com/docs/extensions/
- **Safari Extension Guide**: https://developer.apple.com/documentation/safariservices
- **WebExtensions API**: https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions
- **Python subprocess**: https://docs.python.org/3/library/subprocess.html
- **AppleScript Guide**: https://developer.apple.com/library/archive/documentation/AppleScript/Conceptual/AppleScriptLangGuide/

---

## Support

For issues, questions, or contributions:
1. Check this documentation first
2. Review troubleshooting section
3. Check browser console / Python logs
4. Open an issue on GitHub (if applicable)

---

**Last Updated:** 2025-01-15
