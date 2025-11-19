# Example Scripts

This directory contains example scripts demonstrating various use cases for the Session Viewer tools.

## Available Examples

### 1. `daily_archive.sh`
**Purpose:** Archive all Safari tabs daily at a scheduled time.

**Usage:**
```bash
chmod +x examples/daily_archive.sh
./examples/daily_archive.sh
```

**Schedule with cron:**
```bash
# Run daily at 6 PM
0 18 * * * /path/to/examples/daily_archive.sh
```

**Features:**
- Creates dated output directories
- Generates Markdown, PDF, and JSON formats
- Organized by date for easy browsing

---

### 2. `filter_tabs.py`
**Purpose:** Process only tabs matching specific criteria (e.g., domain, pattern).

**Usage:**
```bash
python3 examples/filter_tabs.py
```

**Customization:**
Edit the script to change filter criteria:
```python
FILTER_DOMAIN = 'github.com'  # Filter by domain
# Or
FILTER_PATTERN = 'python'      # Filter by pattern in URL/title
```

**Use Cases:**
- Archive only GitHub tabs
- Capture tabs from specific project domains
- Filter by keyword in title or URL

---

### 3. `batch_windows.py`
**Purpose:** Process each Safari window separately, creating individual documents.

**Usage:**
```bash
python3 examples/batch_windows.py
```

**Features:**
- Groups tabs by window
- Generates separate document per window
- Useful for organizing by project/context

**Use Cases:**
- Separate archives for different projects
- Organize tabs by workspace
- Generate window-specific reports

---

## Creating Your Own Scripts

### Basic Template

```python
#!/usr/bin/env python3
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / 'src'))

from main import SafariTabCapture
from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator

# Get tabs
capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

# Process tabs
generator = WebarchiveGenerator()
results = generator.process_tabs_parallel(tab_data['tabs'])

# Generate document
doc_gen = DocumentGenerator()
md_path = doc_gen.generate_markdown(results, tab_data['timestamp'])

print(f"Generated: {md_path}")
```

### Integration Examples

**Send to Obsidian:**
```bash
python3 src/main.py --output /tmp/safari_tabs
cp /tmp/safari_tabs/safari_tabs_preview.md \
   "$HOME/Documents/Obsidian/Safari Archives/$(date +%Y%m%d).md"
```

**Email Archive:**
```bash
python3 src/main.py --format pdf --output /tmp
mutt -s "Safari Tabs Archive" user@example.com \
     -a /tmp/safari_tabs_preview.pdf < /dev/null
```

**Backup to Cloud:**
```bash
python3 src/main.py --output ~/Dropbox/safari_archives/$(date +%Y%m%d)
```

---

## Tips

1. **Make scripts executable:**
   ```bash
   chmod +x examples/*.sh
   ```

2. **Test scripts first:**
   ```bash
   python3 examples/filter_tabs.py
   ```

3. **Customize for your workflow:**
   - Adjust output directories
   - Change worker counts
   - Modify timeout values
   - Add custom filtering logic

4. **Schedule with cron:**
   ```bash
   crontab -e
   # Add: 0 18 * * * /path/to/daily_archive.sh
   ```

---

For more examples and detailed documentation, see [../DOCUMENTATION.md](../DOCUMENTATION.md)
