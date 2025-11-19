# Session Viewer - Comprehensive Documentation

**Version 1.0** | Last Updated: 2025-11-19

---

## Table of Contents

1. [Overview](#overview)
2. [Project Components](#project-components)
3. [Browser Extension Guide](#browser-extension-guide)
   - [Chrome/Edge Installation](#chromeedge-installation)
   - [Safari Installation](#safari-installation)
   - [Extension Usage](#extension-usage)
4. [Python Tools Guide](#python-tools-guide)
   - [Installation](#python-installation)
   - [Command-Line Usage](#command-line-usage)
   - [Python API](#python-api)
5. [Examples](#examples)
6. [API Reference](#api-reference)
7. [Architecture](#architecture)
8. [Troubleshooting](#troubleshooting)
9. [Contributing](#contributing)
10. [License](#license)

---

## Overview

**Session Viewer** is a comprehensive browser session management system consisting of:

1. **Browser Extensions** (Chrome, Edge, Safari) - Interactive visual display of all open windows and tabs with screenshot previews
2. **Python Tools** - Command-line utilities for capturing Safari tabs and generating documentation

### Key Features

#### Browser Extensions
- 📱 View all open windows and tabs in a clean grid layout
- 🖼️ Automatic screenshot capture for visual tab identification
- 🎯 One-click navigation to any tab across all windows
- 🔄 Real-time refresh capability
- ⌨️ Keyboard shortcuts (Cmd+Shift+S / Ctrl+Shift+S)
- 💾 Automatic screenshot cleanup
- 🔒 Complete privacy - all data stored locally

#### Python Tools
- 📸 Capture all Safari tabs using AppleScript
- 🗄️ Generate web archives (.webarchive files)
- 🖼️ Create thumbnail previews
- 📝 Generate Markdown documentation
- 📄 Export to PDF (optional)
- 🔧 Parallel processing for speed

### Use Cases

- **Tab Management**: Quickly navigate through dozens or hundreds of tabs
- **Research Sessions**: Document and archive your browsing sessions
- **Presentations**: Visual overview of your workflow
- **Productivity**: Find tabs faster with visual previews
- **Documentation**: Create reports of web research sessions

---

## Project Components

```
Session Viewer/
├── Browser Extensions
│   ├── Chrome_Session_Viewer/        # Chrome/Edge/Brave compatible
│   ├── Safari_Session_Viewer.safariextension/  # Safari legacy
│   └── Safari Session Viewer/        # Safari app extension (Xcode)
│
├── Python Tools
│   ├── src/
│   │   ├── main.py                   # Main orchestrator
│   │   ├── webarchive_gen.py         # Web archive generation
│   │   └── document_gen.py           # Document generation
│   └── scripts/
│       └── get_tabs_json.scpt        # AppleScript tab capture
│
└── Documentation
    ├── README.md                      # Quick start guide
    ├── QUICK_START.md                 # Detailed installation
    ├── INSTALL.md                     # Installation reference
    └── DOCUMENTATION.md               # This file
```

---

## Browser Extension Guide

### Chrome/Edge Installation

The Chrome/Edge version works immediately without any additional setup.

#### Step 1: Enable Developer Mode

**For Chrome:**
```
1. Open chrome://extensions/
2. Toggle "Developer mode" (top-right corner)
```

**For Edge:**
```
1. Open edge://extensions/
2. Toggle "Developer mode" (left sidebar)
```

**For Brave:**
```
1. Open brave://extensions/
2. Toggle "Developer mode" (top-right corner)
```

#### Step 2: Load the Extension

```
1. Click "Load unpacked"
2. Navigate to: Chrome_Session_Viewer/
3. Select the folder
4. Click "Select Folder"
```

✅ **Done!** The extension is now installed.

#### Step 3: Pin the Extension (Optional)

```
1. Click the puzzle piece icon in the toolbar
2. Find "Safari Session Viewer"
3. Click the pin icon to keep it visible
```

### Safari Installation

Safari requires extensions to be packaged as apps through Xcode.

#### Option 1: Using Chrome/Edge Instead (Recommended First)

Before committing to the 13GB Xcode download, test the extension in Chrome or Edge first. The functionality is identical.

#### Option 2: Safari Installation with Xcode

**Prerequisites:**
- macOS 10.15 or later
- Xcode 14+ (~13-14GB download)
- Apple Developer account (free)

**Step 1: Install Xcode**

Using the helper script:
```bash
./install-xcode.sh
```

Or manually:
```bash
# Open Mac App Store
open "macappstore://apps.apple.com/app/xcode/id497799835"

# After installation, configure:
sudo xcode-select -s /Applications/Xcode.app/Contents/Developer
sudo xcodebuild -license accept
```

**Step 2: Convert Extension**

```bash
cd Safari_Session_Viewer.safariextension
./convert-to-safari.sh
```

This creates an Xcode project compatible with modern Safari.

**Step 3: Build and Run**

```bash
# The script opens Xcode automatically, or open manually:
open "Safari Session Viewer/Safari Session Viewer.xcodeproj"
```

In Xcode:
1. Select your development team (required for signing)
2. Click the "Run" button (▶️) or press Cmd+R
3. Safari will open automatically

**Step 4: Enable Extension**

```
1. Safari → Preferences → Extensions
2. Find "Safari Session Viewer"
3. Check the box to enable it
4. Grant permissions if prompted
```

### Extension Usage

#### Opening the Session Viewer

**Method 1: Toolbar Button**
```
Click the extension icon → "Show Windows Sessions"
```

**Method 2: Keyboard Shortcut**
```
Mac:     Cmd + Shift + S
Windows: Ctrl + Shift + S
Linux:   Ctrl + Shift + S
```

#### Interface Overview

```
┌─────────────────────────────────────────────┐
│  [↻ Refresh]                    Session View │
├─────────────────────────────────────────────┤
│  Window 1                          5 tabs    │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│  │      │ │      │ │      │ │      │       │
│  │ Tab  │ │ Tab  │ │ Tab  │ │ Tab  │  ...  │
│  │  1   │ │  2   │ │  3   │ │  4   │       │
│  └──────┘ └──────┘ └──────┘ └──────┘       │
│                                              │
│  Window 2                          3 tabs    │
│  ┌──────┐ ┌──────┐ ┌──────┐                │
│  │      │ │      │ │      │                │
│  │ Tab  │ │ Tab  │ │ Tab  │                │
│  │  1   │ │  2   │ │  3   │                │
│  └──────┘ └──────┘ └──────┘                │
└─────────────────────────────────────────────┘
```

#### Interactions

**Click a Tab Card:**
- Instantly switches to that tab
- Brings the window to focus
- Closes the session viewer

**Hover Over a Tab (1+ seconds):**
- Shows zoomed preview
- Useful for reading small text

**Click Refresh Button:**
- Updates all windows and tabs
- Recaptures screenshots
- Reflects newly opened/closed tabs

**Per-Window Refresh:**
- Each window has its own refresh button
- Updates only that specific window
- Faster than full refresh

#### Screenshot Capture

Screenshots are captured automatically:

1. **On Tab Load**: When a tab finishes loading
2. **On Refresh**: When you click the refresh button
3. **Batch Capture**: Missing screenshots captured in background

**Screenshot Limitations:**
- ❌ Browser internal pages (`chrome://`, `about:`, etc.)
- ❌ Extension pages
- ❌ Some protected/restricted content
- ✅ Regular web pages
- ✅ Most web applications

#### Storage Management

The extension automatically manages storage:

```javascript
// Automatic cleanup occurs:
- When tabs are closed (immediate)
- Every 30 minutes (background cleanup)
- When reopening the session viewer
```

**Storage Limits:**
- Chrome/Edge: ~10MB for local storage
- Safari: System-dependent
- Typical screenshot: 100-500KB
- Capacity: 20-100 tabs (approximate)

---

## Python Tools Guide

The Python tools allow you to capture Safari tabs and generate comprehensive documentation.

### Python Installation

#### Prerequisites

- **macOS** (required for Safari and webarchive tools)
- **Python 3.7+**
- **Safari** installed
- **webarchiver** (included with macOS)
- **qlmanage** (included with macOS)

#### Optional Dependencies

For PDF generation only:

```bash
# Install optional dependencies
pip install -r requirements.txt

# Or install individually:
pip install weasyprint markdown
```

**Note:** Python tools work without these dependencies for Markdown output.

### Command-Line Usage

#### Basic Usage

**Capture tabs and generate Markdown:**
```bash
python src/main.py
```

Output:
```
Fetching Safari tabs via AppleScript...
✓ Found 15 tabs
Processing 15 tabs with 5 workers...
✓ Processing complete: 15/15 successful

============================================================
SAFARI TAB CAPTURE COMPLETE
============================================================
Timestamp: 2025-11-19 14:30:00
Total tabs: 15
Successful: 15

Output files:
  MARKDOWN: output/safari_tabs_preview.md
============================================================
```

#### Advanced Options

**Generate PDF:**
```bash
python src/main.py --format pdf
```

**Generate multiple formats:**
```bash
python src/main.py --format markdown pdf json
```

**Custom output directory:**
```bash
python src/main.py --output ~/Documents/safari_captures
```

**Adjust parallel workers:**
```bash
# Use 10 parallel workers (faster, more resource-intensive)
python src/main.py --workers 10

# Use 2 workers (slower, lighter on system)
python src/main.py --workers 2
```

**Increase timeout:**
```bash
# Increase timeout for slow-loading pages
python src/main.py --timeout 60
```

**Verbose logging:**
```bash
python src/main.py --verbose
```

#### Complete Example

```bash
# Capture tabs, generate both Markdown and PDF,
# use 8 workers, 60s timeout, save to custom location
python src/main.py \
  --format markdown pdf json \
  --workers 8 \
  --timeout 60 \
  --output ~/Documents/my_research_session \
  --verbose
```

#### Output Files

After running, you'll find:

```
output/
├── safari_tabs_preview.md        # Markdown document
├── safari_tabs_preview.pdf       # PDF document (if requested)
├── processing_summary.json       # JSON summary (if requested)
├── webarchives/                  # Web archives
│   ├── w1_t1.webarchive
│   ├── w1_t2.webarchive
│   └── ...
└── thumbnails/                   # Thumbnail images
    ├── w1_t1.png
    ├── w1_t2.png
    └── ...
```

### Python API

#### Using as a Module

```python
from src.main import SafariTabCapture

# Initialize
capturer = SafariTabCapture(
    output_dir="my_output",
    max_workers=5,
    timeout=30
)

# Capture and process
result = capturer.run(formats=['markdown', 'pdf'])

# Check results
if result['success']:
    print(f"Captured {result['successful']} tabs")
    print(f"Files: {result['output_files']}")
else:
    print(f"Error: {result['error']}")
```

#### WebarchiveGenerator

```python
from src.webarchive_gen import WebarchiveGenerator

# Initialize
generator = WebarchiveGenerator(
    output_dir="output",
    timeout=30
)

# Process single tab
result = generator.process_tab(
    url="https://example.com",
    title="Example Domain",
    window_num=1,
    tab_num=1
)

print(f"Webarchive: {result['webarchive']['success']}")
print(f"Thumbnail: {result['thumbnail']['success']}")

# Process multiple tabs
tabs = [
    {'url': 'https://example.com', 'title': 'Example', 'windowNum': 1, 'tabNum': 1},
    {'url': 'https://github.com', 'title': 'GitHub', 'windowNum': 1, 'tabNum': 2},
]

results = generator.process_tabs_parallel(tabs, max_workers=5)
```

#### DocumentGenerator

```python
from src.document_gen import DocumentGenerator

# Initialize
doc_gen = DocumentGenerator(output_dir="output")

# Generate Markdown
md_path = doc_gen.generate_markdown(
    results=processing_results,
    timestamp="2025-11-19 14:30:00",
    output_filename="my_tabs.md"
)

# Generate PDF (requires weasyprint)
pdf_path = doc_gen.generate_pdf(
    markdown_path=md_path,
    output_filename="my_tabs.pdf"
)

# Generate JSON summary
json_path = doc_gen.generate_summary_json(
    results=processing_results,
    timestamp="2025-11-19 14:30:00"
)
```

---

## Examples

### Example 1: Daily Research Documentation

Capture your daily research session:

```bash
#!/bin/bash
# daily_research.sh

# Set date-based output directory
DATE=$(date +"%Y-%m-%d")
OUTPUT_DIR=~/Research/Sessions/$DATE

# Capture and document
python src/main.py \
  --format markdown pdf \
  --output "$OUTPUT_DIR" \
  --workers 8

echo "Research session saved to: $OUTPUT_DIR"
```

### Example 2: Quick Tab Audit

Quick check of what tabs are open:

```bash
# Just get JSON summary
python src/main.py --format json

# View summary
python -m json.tool output/processing_summary.json
```

### Example 3: Archive Before Browser Update

Create complete backup before updating browser:

```bash
#!/bin/bash
# browser_backup.sh

BACKUP_DIR=~/Browser_Backups/$(date +"%Y-%m-%d_%H-%M")

python src/main.py \
  --format markdown pdf json \
  --output "$BACKUP_DIR" \
  --workers 10 \
  --timeout 60

# Create archive
cd ~/Browser_Backups
tar -czf "$(date +"%Y-%m-%d_%H-%M").tar.gz" "$(date +"%Y-%m-%d_%H-%M")"

echo "Backup completed: $BACKUP_DIR"
```

### Example 4: Custom Python Script

```python
#!/usr/bin/env python3
"""Custom tab processor with filtering."""

from src.main import SafariTabCapture
import json

def process_tabs_by_domain(domain_filter):
    """Process only tabs matching a specific domain."""
    
    # Get tabs
    capturer = SafariTabCapture()
    tab_data = capturer.get_safari_tabs()
    
    # Filter tabs
    filtered_tabs = [
        tab for tab in tab_data['tabs']
        if domain_filter in tab['url']
    ]
    
    print(f"Found {len(filtered_tabs)} tabs matching '{domain_filter}'")
    
    # Process filtered tabs
    if filtered_tabs:
        results = capturer.process_tabs(filtered_tabs)
        output = capturer.generate_documents(
            results,
            tab_data['timestamp'],
            formats=['markdown']
        )
        print(f"Documentation: {output['markdown']}")
    
    return filtered_tabs

# Usage
if __name__ == "__main__":
    process_tabs_by_domain("github.com")
```

### Example 5: Browser Extension with Custom CSS

Customize the session viewer appearance:

```javascript
// Add to sessions.css for custom styling

/* Dark theme */
body.dark-theme {
  background: #1a1a1a;
  color: #ffffff;
}

.dark-theme .tab-card {
  background: #2d2d2d;
  border-color: #404040;
}

.dark-theme .tab-card:hover {
  background: #363636;
  border-color: #0071e3;
}

/* Compact mode */
.compact .tab-card {
  width: 150px;
}

.compact .tab-image-container {
  height: 100px;
}

/* Large preview mode */
.large-preview .tab-card {
  width: 400px;
}

.large-preview .tab-image-container {
  height: 300px;
}
```

---

## API Reference

### Python API

#### SafariTabCapture Class

```python
class SafariTabCapture:
    def __init__(
        self,
        output_dir: str = "output",
        max_workers: int = 5,
        timeout: int = 30
    )
```

**Methods:**

| Method | Description | Returns |
|--------|-------------|---------|
| `get_safari_tabs()` | Fetch all Safari tabs via AppleScript | Dict with tabs and timestamp |
| `process_tabs(tabs)` | Process tabs to create archives | List of results |
| `generate_documents(results, timestamp, formats)` | Generate output documents | Dict of file paths |
| `run(formats)` | Run complete pipeline | Dict with status and files |

#### WebarchiveGenerator Class

```python
class WebarchiveGenerator:
    def __init__(
        self,
        output_dir: str = "output",
        timeout: int = 30
    )
```

**Methods:**

| Method | Description | Returns |
|--------|-------------|---------|
| `create_webarchive(url, output_name)` | Create web archive from URL | Dict with success/path/error |
| `generate_thumbnail(webarchive_path, output_name, size)` | Generate thumbnail | Dict with success/path/error |
| `process_tab(url, title, window_num, tab_num)` | Process single tab | Dict with full results |
| `process_tabs_parallel(tabs, max_workers)` | Process multiple tabs | List of results |

#### DocumentGenerator Class

```python
class DocumentGenerator:
    def __init__(self, output_dir: str = "output")
```

**Methods:**

| Method | Description | Returns |
|--------|-------------|---------|
| `generate_markdown(results, timestamp, output_filename, embed_images)` | Create Markdown doc | Path to file |
| `generate_pdf(markdown_path, output_filename)` | Create PDF from Markdown | Path to file |
| `generate_summary_json(results, timestamp, output_filename)` | Create JSON summary | Path to file |

### Browser Extension API

#### Background Script (background.js)

```javascript
// Capture single tab screenshot
chrome.runtime.sendMessage({
  action: 'captureTab',
  tabId: 123
}, (response) => {
  console.log(response.screenshot); // Base64 PNG
});

// Batch capture multiple tabs
chrome.runtime.sendMessage({
  action: 'captureAllTabs',
  tabIds: [1, 2, 3, 4, 5]
}, (response) => {
  console.log(`Captured: ${response.captured}`);
  console.log(`Failed: ${response.failed}`);
});
```

#### Storage Keys

```javascript
// Screenshot storage format
`screenshot_${tabId}` → Base64 PNG data

// Example: Get screenshot
chrome.storage.local.get(`screenshot_123`, (result) => {
  const screenshot = result['screenshot_123'];
});

// Example: Remove screenshot
chrome.storage.local.remove(`screenshot_123`);
```

---

## Architecture

### Browser Extension Architecture

```
┌─────────────────────────────────────────────────┐
│                   Browser UI                     │
├─────────────────────────────────────────────────┤
│                                                  │
│  ┌──────────┐         ┌───────────────────┐    │
│  │  Popup   │────────▶│  Sessions Page    │    │
│  │ (popup.  │         │  (sessions.html)  │    │
│  │  html/js)│         │                   │    │
│  └──────────┘         └──────┬────────────┘    │
│                              │                  │
│                              │ Query tabs       │
│                              │ Request          │
│                              ▼ screenshots      │
│                    ┌──────────────────┐         │
│                    │  Background      │         │
│                    │  Service Worker  │         │
│                    │  (background.js) │         │
│                    └────────┬─────────┘         │
│                             │                   │
│                             │ Store/Retrieve    │
│                             ▼                   │
│                    ┌──────────────────┐         │
│                    │  chrome.storage  │         │
│                    │  .local          │         │
│                    └──────────────────┘         │
└─────────────────────────────────────────────────┘
```

**Key Components:**

1. **Popup** (`popup.html/js`): Toolbar button interface
2. **Sessions Page** (`sessions.html/js/css`): Main viewer interface
3. **Background Script** (`background.js`): Screenshot capture and storage management
4. **Storage**: Local screenshot cache

**Data Flow:**

```
1. User clicks extension icon
2. Popup opens → User clicks "Show Windows Sessions"
3. Sessions page opens → Queries all windows/tabs via chrome.tabs API
4. For each tab without screenshot:
   - Sends message to background script
   - Background activates tab and captures screenshot
   - Stores in chrome.storage.local
5. Sessions page retrieves and displays screenshots
6. User clicks tab → Sessions page uses chrome.tabs.update()
```

### Python Tools Architecture

```
┌────────────────────────────────────────────────┐
│               Safari Browser                    │
└──────────────┬─────────────────────────────────┘
               │
               │ AppleScript Query
               ▼
┌────────────────────────────────────────────────┐
│         get_tabs_json.scpt                      │
│  (Extracts all windows/tabs → JSON)            │
└──────────────┬─────────────────────────────────┘
               │
               │ JSON data
               ▼
┌────────────────────────────────────────────────┐
│            main.py (Orchestrator)               │
│  ┌──────────────────────────────────────────┐  │
│  │  SafariTabCapture                        │  │
│  └────┬─────────────────────────────────────┘  │
│       │                                         │
│       ├──▶ WebarchiveGenerator                 │
│       │    - Create .webarchive files          │
│       │    - Generate thumbnails via qlmanage  │
│       │    - Parallel processing               │
│       │                                         │
│       └──▶ DocumentGenerator                   │
│            - Generate Markdown                 │
│            - Generate PDF (optional)           │
│            - Generate JSON summary             │
└────────────────────┬───────────────────────────┘
                     │
                     │ Output files
                     ▼
┌────────────────────────────────────────────────┐
│              Output Directory                   │
│  ├── safari_tabs_preview.md                    │
│  ├── safari_tabs_preview.pdf                   │
│  ├── processing_summary.json                   │
│  ├── webarchives/                              │
│  │   ├── w1_t1.webarchive                     │
│  │   └── ...                                   │
│  └── thumbnails/                               │
│      ├── w1_t1.png                             │
│      └── ...                                   │
└────────────────────────────────────────────────┘
```

**Processing Pipeline:**

```
1. AppleScript queries Safari → Returns JSON with all tabs
2. Main orchestrator receives tab data
3. WebarchiveGenerator processes tabs in parallel:
   - For each tab:
     a. webarchiver creates .webarchive file
     b. qlmanage generates PNG thumbnail
   - Results collected and sorted
4. DocumentGenerator creates output documents:
   - Markdown with embedded images/links
   - PDF (if weasyprint installed)
   - JSON summary
5. Files written to output directory
```

---

## Troubleshooting

### Browser Extension Issues

#### Extension Not Loading

**Problem:** Extension doesn't appear after loading

**Solutions:**
```
✓ Verify Developer mode is enabled
✓ Check browser version compatibility
✓ Look for errors in browser console (F12)
✓ Try reloading the extension
✓ Restart browser
```

#### Screenshots Not Capturing

**Problem:** Tabs show "No preview available"

**Cause:** Several limitations prevent screenshot capture

**Cannot capture:**
- `chrome://` internal pages
- `about:` pages
- `safari-web-extension://` pages
- Chrome Web Store / Safari Extensions Gallery
- Some protected/DRM content

**Solutions:**
```
✓ Ensure tabs are fully loaded
✓ Click the refresh button
✓ Check browser console for errors
✓ Verify extension permissions
✓ Try navigating to the tab and back
```

#### Keyboard Shortcut Not Working

**Problem:** Cmd+Shift+S / Ctrl+Shift+S doesn't work

**Solutions:**
```
✓ Check if another extension uses the same shortcut
✓ Go to chrome://extensions/shortcuts
✓ Verify/reassign the keyboard shortcut
✓ Restart browser after changes
```

#### Performance Issues

**Problem:** Browser slows down with extension

**Causes:**
- Too many tabs open
- Large screenshots in storage
- Frequent refresh

**Solutions:**
```bash
# Clear old screenshots via console
chrome.storage.local.clear()

# Or selectively:
chrome.storage.local.get(null, (items) => {
  const keys = Object.keys(items).filter(k => k.startsWith('screenshot_'));
  chrome.storage.local.remove(keys);
});
```

### Python Tools Issues

#### AppleScript Fails

**Problem:** `get_tabs_json.scpt` returns error

**Error:** "Safari got an error: Can't get window 1"

**Solutions:**
```bash
# Grant Terminal access to control Safari
1. System Preferences → Security & Privacy
2. Privacy → Automation
3. Enable Terminal → Safari

# Or run from AppleScript Editor instead:
open scripts/get_tabs_json.scpt
```

#### Webarchiver Not Found

**Problem:** `webarchiver: command not found`

**Solution:**
```bash
# Verify webarchiver is installed (comes with macOS)
which webarchiver

# Should output: /usr/bin/webarchiver

# If not found, ensure you're on macOS
# webarchiver is not available on Linux/Windows
```

#### Thumbnail Generation Fails

**Problem:** Thumbnails not created

**Solutions:**
```bash
# Check qlmanage availability
which qlmanage

# Test qlmanage
qlmanage -t -s 1920 -o /tmp path/to/file.webarchive

# Check output directory permissions
ls -la output/thumbnails/
chmod 755 output/thumbnails/
```

#### PDF Generation Fails

**Problem:** `ImportError: No module named 'weasyprint'`

**Solution:**
```bash
# Install required packages
pip install weasyprint markdown

# On macOS, may need additional dependencies:
brew install cairo pango gdk-pixbuf libffi
pip install weasyprint markdown

# Alternative: Use Markdown output only
python src/main.py --format markdown
```

#### Timeout Errors

**Problem:** "Timeout after 30s" for slow-loading pages

**Solution:**
```bash
# Increase timeout
python src/main.py --timeout 60

# Or modify programmatically:
capturer = SafariTabCapture(timeout=60)
```

#### Permission Denied Errors

**Problem:** Cannot write to output directory

**Solution:**
```bash
# Check permissions
ls -la output/

# Fix permissions
chmod 755 output/
chmod 755 output/webarchives/
chmod 755 output/thumbnails/

# Use different output directory
python src/main.py --output ~/Documents/safari_output
```

---

## Contributing

### Development Setup

```bash
# Clone repository
git clone https://github.com/yourusername/session-viewer.git
cd session-viewer

# For Python development
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# For extension development
# Just edit files and reload extension in browser
```

### Code Style

**Python:**
```python
# Follow PEP 8
# Use type hints
# Include docstrings

def process_tab(
    self,
    url: str,
    title: str,
    window_num: int,
    tab_num: int
) -> Dict[str, any]:
    """
    Process a single tab.
    
    Args:
        url: Tab URL
        title: Tab title
        window_num: Window number
        tab_num: Tab number
    
    Returns:
        Dict with processing results
    """
    pass
```

**JavaScript:**
```javascript
// Use async/await for asynchronous operations
// Add JSDoc comments
// Use const/let, not var

/**
 * Capture screenshot of a tab
 * @param {number} tabId - The tab ID
 * @returns {Promise<string|null>} Base64 screenshot or null
 */
async function captureTabScreenshot(tabId) {
  // ...
}
```

### Testing

**Browser Extension:**
```javascript
// Manual testing checklist:
☐ Install extension in Chrome
☐ Install extension in Edge
☐ Test with 1 window, few tabs
☐ Test with multiple windows, many tabs
☐ Test screenshot capture
☐ Test tab switching
☐ Test refresh functionality
☐ Test keyboard shortcut
☐ Check browser console for errors
☐ Test storage cleanup
```

**Python Tools:**
```bash
# Run basic tests
python test_demo.py

# Test individual modules
python src/webarchive_gen.py
python src/document_gen.py

# Test full pipeline
python src/main.py --verbose
```

### Submitting Changes

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "Add: Description of changes"

# Push and create pull request
git push origin feature/your-feature-name
```

### Feature Requests

Ideas for future enhancements:

- [ ] Dark mode for sessions page
- [ ] Export sessions to JSON
- [ ] Import/restore sessions
- [ ] Tab search/filter
- [ ] Custom screenshot quality settings
- [ ] Cloud sync option
- [ ] Windows/Linux support for Python tools
- [ ] Firefox extension version

---

## License

MIT License

Copyright (c) 2025 Session Viewer Project

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## Additional Resources

### Related Documentation

- [README.md](README.md) - Quick start guide
- [QUICK_START.md](QUICK_START.md) - Detailed installation instructions
- [INSTALL.md](INSTALL.md) - Installation reference
- [Chrome Extension README](Chrome_Session_Viewer/README.md) - Chrome-specific guide

### External References

- [Chrome Extension API](https://developer.chrome.com/docs/extensions/reference/)
- [Safari App Extensions](https://developer.apple.com/documentation/safariservices/safari_app_extensions)
- [AppleScript Language Guide](https://developer.apple.com/library/archive/documentation/AppleScript/Conceptual/AppleScriptLangGuide/)
- [Python subprocess module](https://docs.python.org/3/library/subprocess.html)

### Credits

Inspired by:
- [Tab Suspender for Chrome](https://github.com/sergey-drpa/Tab-Suspender)

Built with:
- Chrome Extension Manifest V3
- Safari WebExtension API
- Python 3
- AppleScript
- macOS native tools (webarchiver, qlmanage)

---

**Last Updated:** 2025-11-19  
**Version:** 1.0  
**Maintained by:** Session Viewer Project
