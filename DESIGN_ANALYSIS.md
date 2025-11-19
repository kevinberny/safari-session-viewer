# Safari Tab Preview Solution - Analysis & Design

## Executive Summary

After researching Safari and macOS built-in features, there are **two viable approaches**:

1. **Native macOS approach** - Using built-in Safari features + command-line tools
2. **Third-party approach** - Using Playwright/Puppeteer for screenshots

**Recommendation:** Use the **native macOS approach** for better integration and reliability.

---

## Current State: scripts/main.scpt

**What it does:**
- Collects all Safari tab URLs and titles
- Sends them to Bear notes app
- **Limitation:** No visual previews, just text URLs

**What we need to add:**
- Capture web page previews/screenshots
- Generate Markdown or PDF output

---

## Research Findings: Built-in macOS/Safari Features

### 1. Safari Web Archives (.webarchive)

**What they are:**
- Native Safari format that saves complete web pages
- Includes HTML, CSS, images, and other resources
- Binary plist format readable by Quick Look

**Access methods:**
- **Manual:** File > Save As > Web Archive (in Safari)
- **AppleScript:** Requires GUI scripting (not reliable)
- **Command-line:** `webarchiver` tool (available via Homebrew)

**Advantages:**
- Preserves complete page state (not just screenshot)
- Can be viewed offline in Safari
- macOS Quick Look can preview them
- No external browser dependencies

**Disadvantages:**
- `webarchiver` requires Homebrew installation
- Binary format (not as portable as Markdown)

### 2. macOS Quick Look (qlmanage)

**What it is:**
- Built-in macOS thumbnail/preview generator
- Command: `qlmanage -t -s 1920 -o output_dir file.webarchive`

**Capabilities:**
- Generate thumbnails from web archives
- Multiple output sizes
- PNG format output
- Works with many file types (PDF, images, web archives, etc.)

**Advantages:**
- No installation required (built into macOS)
- Fast thumbnail generation
- Consistent with macOS look and feel

**Disadvantages:**
- Thumbnail quality may vary
- Limited control over rendering

### 3. Safari Reading List

**What it does:**
- Saves pages for offline reading
- Syncs across iCloud devices
- Stores simplified version of pages

**Access:**
- Bookmarks > Add to Reading List
- Database: `~/Library/Safari/Bookmarks.plist`

**For our use case:**
- **Limited value:** No built-in preview export
- **Advantage:** Could batch-add tabs to Reading List for long-term storage
- **Disadvantage:** Doesn't help with preview generation

### 4. Safari Bookmarks

**What they do:**
- Store URLs with metadata
- Export to HTML format (File > Export Bookmarks)

**For our use case:**
- **Limited value:** No preview images in export
- **Advantage:** Could batch-bookmark all tabs
- **Disadvantage:** Export is just URLs, no visuals

---

## Solution Design Comparison

### Option A: Native macOS Approach (RECOMMENDED)

**Architecture:**
```
AppleScript (tab URLs) → webarchiver → .webarchive files → qlmanage → thumbnails → MD/PDF
```

**Technology Stack:**
- AppleScript (reuse existing scripts/main.scpt)
- `webarchiver` (Homebrew package)
- `qlmanage` (built-in macOS)
- Python/Shell script for orchestration
- Markdown generation or `weasyprint` for PDF

**Workflow:**
1. Run AppleScript to get all tab URLs (existing functionality)
2. For each URL, run: `webarchiver -url "URL" -output tab_N.webarchive`
3. Generate thumbnails: `qlmanage -t -s 1920 -o ./thumbnails tab_N.webarchive`
4. Create Markdown with embedded thumbnail images
5. Optional: Convert Markdown to PDF

**Advantages:**
- ✅ Uses native macOS tools (better system integration)
- ✅ Web archives are viewable in Safari (click to open full page)
- ✅ No heavy browser automation dependencies
- ✅ Faster than spinning up headless browsers
- ✅ Preserves complete page state (not just visual)
- ✅ Works offline after archives are created
- ✅ Quick Look integration for previews

**Disadvantages:**
- ❌ Requires Homebrew installation of `webarchiver`
- ❌ Less control over rendering compared to Playwright
- ❌ Thumbnail quality limited by Quick Look
- ❌ May not handle dynamic JavaScript-heavy sites as well

**Installation:**
```bash
brew install webarchiver
```

### Option B: Playwright Headless Browser

**Architecture:**
```
AppleScript (tab URLs) → Playwright → screenshots → MD/PDF
```

**Technology Stack:**
- AppleScript (reuse existing)
- Playwright (Python)
- Python for orchestration
- Markdown/PDF generation

**Workflow:**
1. Run AppleScript to get all tab URLs
2. Launch Playwright headless Chromium
3. For each URL, navigate and screenshot
4. Generate Markdown/PDF

**Advantages:**
- ✅ High-quality screenshots
- ✅ Full control over viewport, rendering, wait times
- ✅ Handles dynamic JavaScript sites perfectly
- ✅ Can capture full page or specific elements

**Disadvantages:**
- ❌ Requires ~300MB Chromium download
- ❌ Slower (browser startup overhead)
- ❌ More dependencies
- ❌ Screenshots are static (can't interact with saved content)
- ❌ Network dependency for each capture

---

## Hybrid Approach Consideration

**Could we combine Reading List + Automation?**

Theoretically yes:
1. AppleScript to add all tabs to Reading List
2. Reading List stores offline copies automatically
3. Access Reading List database to get stored pages
4. Generate previews from cached pages

**Reality check:**
- Reading List database is proprietary format
- No official API to access cached content
- Would require reverse engineering
- **Not recommended** - too fragile

---

## Recommended Solution: Native macOS Approach

### Architecture Diagram

```
┌─────────────────┐
│  Safari Tabs    │
└────────┬────────┘
         │
         ▼
┌──────────────────────────┐
│  AppleScript             │
│  (scripts/main.scpt)     │ ← Get URLs + titles
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  webarchiver (Homebrew)  │ ← Save as .webarchive
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  qlmanage (Built-in)     │ ← Generate thumbnails
└────────┬─────────────────┘
         │
         ▼
┌──────────────────────────┐
│  Python Script           │ ← Create MD/PDF
└──────────────────────────┘
```

### Implementation Steps

#### 1. Enhance scripts/main.scpt

Modify to return JSON with structured data:
```applescript
{
  "timestamp": "2025-10-21 15:30:00",
  "tabs": [
    {
      "window": 1,
      "tab": 1,
      "title": "Example Domain",
      "url": "https://example.com"
    }
  ]
}
```

#### 2. Create webarchive_generator.py

```python
import subprocess
import json
import os

def create_webarchive(url, output_path):
    """Create web archive from URL using webarchiver."""
    cmd = ['webarchiver', '-url', url, '-output', output_path]
    result = subprocess.run(cmd, capture_output=True)
    return result.returncode == 0

def generate_thumbnail(webarchive_path, output_dir, size=1920):
    """Generate thumbnail from webarchive using qlmanage."""
    cmd = ['qlmanage', '-t', '-s', str(size), '-o', output_dir, webarchive_path]
    result = subprocess.run(cmd, capture_output=True)
    return result.returncode == 0
```

#### 3. Create document_generator.py

Generate Markdown with:
- Table of contents
- Thumbnails embedded as images
- Links to original URLs
- Links to .webarchive files (for full page access)

#### 4. Main orchestration script

```python
# main.py
1. Run AppleScript to get tab data
2. Create output directories
3. For each tab (parallel processing):
   a. Create webarchive
   b. Generate thumbnail
   c. Track metadata
4. Generate Markdown document
5. Optionally convert to PDF
```

### File Structure

```
Safari_Previews/
├── scripts/
│   └── main.scpt           # Tab collector (existing, to be enhanced)
├── src/
│   ├── webarchive_gen.py   # Webarchive + thumbnail generator
│   ├── document_gen.py     # Markdown/PDF generator
│   └── main.py             # Orchestrator
├── output/
│   ├── webarchives/        # .webarchive files
│   ├── thumbnails/         # PNG thumbnails
│   ├── safari_tabs.json    # Raw tab data
│   ├── preview.md          # Markdown output
│   └── preview.pdf         # PDF output (optional)
├── requirements.txt
└── README.md
```

### Dependencies

**System requirements:**
- macOS 10.14+
- Homebrew

**Installation:**
```bash
# Install webarchiver
brew install webarchiver

# Python packages (minimal)
pip install weasyprint  # Only if PDF needed
```

### Output Format: Markdown

```markdown
# Safari Tab Previews
**Generated:** 2025-10-21 15:30:00
**Total Tabs:** 15

## Table of Contents
- [Window 1](#window-1) (8 tabs)
- [Window 2](#window-2) (7 tabs)

---

## Window 1

### Tab 1: Example Domain

**URL:** https://example.com
**Captured:** 2025-10-21 15:30:00

![Preview](thumbnails/window1_tab1.png)

📁 [Open Web Archive](webarchives/window1_tab1.webarchive)
🔗 [Visit Original URL](https://example.com)

---
```

### Advantages of This Approach

1. **Double value from archives:**
   - Thumbnails for quick preview in document
   - Full web archives for detailed viewing

2. **Native integration:**
   - Archives open in Safari
   - Quick Look works on archives
   - No external dependencies beyond Homebrew

3. **Offline capability:**
   - Web archives are fully self-contained
   - Can browse saved pages without internet

4. **Speed:**
   - Faster than browser automation
   - Can process 10-20 tabs per minute

5. **Simplicity:**
   - Fewer moving parts
   - Standard macOS tools
   - Easy to maintain

---

## Alternative Use Cases

### Use Case 1: Archive + Reading List Combo

**Workflow:**
1. Run script to create web archives of all tabs
2. Use AppleScript to add all tabs to Reading List
3. Generate preview document

**Benefit:**
- Archives for long-term storage
- Reading List for quick access across devices
- Preview document for reference

### Use Case 2: Bookmark All Tabs with Archive Links

**Workflow:**
1. Create web archives
2. Generate local HTML file with thumbnails
3. Bookmark the HTML file in Safari

**Benefit:**
- One bookmark to access all saved tabs
- Thumbnail gallery interface
- Archives linked for full content

---

## Performance Estimates

### Native macOS Approach

**Per tab:**
- Webarchive creation: 3-5 seconds
- Thumbnail generation: 1-2 seconds
- **Total:** ~5-7 seconds per tab

**Batch (50 tabs):**
- Sequential: ~5-6 minutes
- Parallel (5 concurrent): ~1-2 minutes

### Playwright Approach (comparison)

**Per tab:**
- Browser launch (one-time): 2-3 seconds
- Page load + screenshot: 5-10 seconds
- **Total:** ~5-10 seconds per tab

**Batch (50 tabs):**
- Sequential: ~5-8 minutes
- Parallel (5 concurrent): ~2-3 minutes

**Winner:** Native approach is comparable or faster, with less overhead

---

## Error Handling

### Common Failure Scenarios

1. **URL fails to load**
   - Webarchiver timeout (30s default)
   - Skip and log error
   - Continue with remaining tabs

2. **Thumbnail generation fails**
   - Fall back to generic icon
   - Note failure in document

3. **Protected/login pages**
   - Webarchive will save login page
   - Note: User should log in manually if needed
   - Alternative: Use Playwright for authenticated sessions

---

## Migration from Current Setup

**Current:** `scripts/main.scpt` → Bear note with URLs

**Proposed:**
1. Keep existing script, enhance output format
2. Add new pipeline for previews
3. User can choose output:
   - Bear note (existing)
   - Markdown with previews (new)
   - PDF with previews (new)
   - Both (best of both worlds)

**CLI Interface:**
```bash
# Just URLs to Bear (existing behavior)
./capture_tabs.sh --output bear

# Markdown with previews
./capture_tabs.sh --output markdown

# PDF with previews
./capture_tabs.sh --output pdf

# Both Bear and Markdown
./capture_tabs.sh --output bear,markdown
```

---

## Final Recommendation

**Use the Native macOS approach** with these components:

1. ✅ **webarchiver** - Create web archives (Homebrew)
2. ✅ **qlmanage** - Generate thumbnails (built-in)
3. ✅ **AppleScript** - Collect tab URLs (existing)
4. ✅ **Python** - Orchestrate and generate documents

**Why this is best:**
- Leverages macOS native capabilities
- Minimal external dependencies
- Fast and reliable
- Produces both previews AND full archives
- Easy to maintain and extend

**When to use Playwright instead:**
- Need pixel-perfect screenshots
- Dealing with complex JavaScript applications
- Need to interact with pages (fill forms, click buttons)
- Willing to accept larger dependencies

---

## Next Steps

1. Install webarchiver: `brew install webarchiver`
2. Test webarchiver with sample URLs
3. Test qlmanage thumbnail generation
4. Enhance scripts/main.scpt to output JSON
5. Create Python orchestration script
6. Build document generator
7. Add CLI interface
8. Test with real Safari tabs

**Estimated development time:** 1-2 days for MVP
