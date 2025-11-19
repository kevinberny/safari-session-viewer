# Session Viewer - Example Scripts

This directory contains practical example scripts demonstrating various use cases.

## Available Examples

### 1. Daily Backup (`daily_backup.sh`)

Automated daily backup of Safari tabs.

**Features:**
- Date-stamped output directories
- Automatic compression (tar.gz)
- Cleanup of old backups (>30 days)
- Summary statistics
- Cron-compatible

**Setup:**
```bash
chmod +x daily_backup.sh
```

**Usage:**
```bash
# Manual run
./daily_backup.sh

# Schedule daily backups (6 PM)
crontab -e
# Add: 0 18 * * * /path/to/examples/daily_backup.sh
```

**Output:**
```
~/Safari_Backups/
├── 2025-11-19/
│   ├── safari_tabs_preview.md
│   ├── safari_tabs_preview.pdf
│   ├── processing_summary.json
│   ├── webarchives/
│   └── thumbnails/
└── 2025-11-19.tar.gz
```

---

### 2. Filter by Domain (`filter_by_domain.py`)

Capture only tabs matching specific domains.

**Features:**
- Simple domain matching
- Regex pattern support
- Interactive confirmation
- Custom output directories
- Shows matched tabs before processing

**Usage:**
```bash
# Simple domain filter
python filter_by_domain.py github.com

# With custom output
python filter_by_domain.py stackoverflow.com --output ~/StackOverflow_Research

# Regex patterns
python filter_by_domain.py "github.com|gitlab.com" --regex
python filter_by_domain.py ".*arxiv.org.*" --regex
```

**Example Output:**
```
🔍 Searching for tabs matching: github.com
📱 Total open tabs: 47
✓ Found 12 matching tabs

Matched tabs:
--------------------------------------------------------------------------------
[W1:T3] awesome-python: A curated list of awesome Python frameworks
         https://github.com/vinta/awesome-python

[W1:T7] tensorflow/tensorflow: An Open Source Machine Learning...
         https://github.com/tensorflow/tensorflow

...

Process these tabs? [Y/n]:
```

---

### 3. Weekly Archive (`weekly_archive.sh`)

Comprehensive weekly archive organized by week number.

**Features:**
- Week-based organization (2025-W47)
- Full processing with all formats
- Automatic compression
- Cleanup of old archives (>12 weeks)
- Detailed statistics
- Cron-compatible

**Setup:**
```bash
chmod +x weekly_archive.sh
```

**Usage:**
```bash
# Manual run
./weekly_archive.sh

# Schedule weekly (Friday 6 PM)
crontab -e
# Add: 0 18 * * 5 /path/to/examples/weekly_archive.sh
```

**Output:**
```
~/Archives/Safari_Tabs/
└── 2025/
    ├── 2025-W47/
    │   └── [all files]
    ├── 2025-W47.tar.gz
    ├── 2025-W48.tar.gz
    └── ...
```

---

### 4. Research Session (`research_session.py`)

Interactive documentation tool with metadata and organization.

**Features:**
- Interactive metadata collection
- Custom research notes
- Topic-based organization
- Tags and categories
- Priority levels
- Automatic README generation
- JSON metadata export
- Quick auto mode

**Usage:**

**Interactive Mode:**
```bash
python research_session.py
```

Prompts for:
- Research topic
- Session description
- Tags
- Category (Research/Development/Reference/Other)
- Priority (1-5)

**Automatic Mode:**
```bash
python research_session.py --topic "Machine Learning" --auto
```

**Custom Directory:**
```bash
python research_session.py --base-dir ~/Documents/Research
```

**Output Structure:**
```
~/Research/
└── Research/
    └── machine_learning_2025-11-19_14-30/
        ├── README.md
        ├── session_metadata.json
        ├── safari_tabs_preview.md
        ├── safari_tabs_preview.pdf
        ├── processing_summary.json
        ├── webarchives/
        └── thumbnails/
```

**Generated README Example:**
```markdown
# Machine Learning

**Category:** Research
**Date:** 2025-11-19 14:30
**Priority:** ⭐⭐⭐⭐

## Description

Deep learning papers for computer vision project.
Focus on transformer architectures.

## Tags

`deep-learning`, `computer-vision`, `transformers`

## Files

- safari_tabs_preview.md
- safari_tabs_preview.pdf
- ...

## Notes

Add your research notes here...
```

---

## Advanced Examples

### Custom Tab Processing

```python
#!/usr/bin/env python3
"""Process only tabs from specific window."""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.main import SafariTabCapture

capturer = SafariTabCapture(output_dir="window_1_only")
data = capturer.get_safari_tabs()

# Filter to window 1 only
window_1_tabs = [t for t in data['tabs'] if t['windowNum'] == 1]

print(f"Processing {len(window_1_tabs)} tabs from window 1...")
results = capturer.process_tabs(window_1_tabs)
capturer.generate_documents(results, data['timestamp'], ['markdown'])
```

### Integration with Evernote

```python
#!/usr/bin/env python3
"""Send captured session to Evernote."""

import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.main import SafariTabCapture

# Capture
capturer = SafariTabCapture()
result = capturer.run(formats=['markdown'])

if result['success']:
    md_path = result['output_files']['markdown']
    
    # Send to Evernote (using evernote-sdk)
    # pip install evernote3
    from evernote.api.client import EvernoteClient
    
    client = EvernoteClient(token='YOUR_TOKEN', sandbox=False)
    note_store = client.get_note_store()
    
    with open(md_path) as f:
        content = f.read()
    
    # Create note
    note = Note()
    note.title = f"Safari Session - {result['timestamp']}"
    note.content = f'<?xml version="1.0" encoding="UTF-8"?><!DOCTYPE en-note SYSTEM "http://xml.evernote.com/pub/enml2.dtd"><en-note>{content}</en-note>'
    
    created_note = note_store.createNote(note)
    print(f"✓ Created Evernote note: {created_note.guid}")
```

### Send Email Report

```python
#!/usr/bin/env python3
"""Email weekly research report."""

import sys
from pathlib import Path
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

sys.path.insert(0, str(Path(__file__).parent.parent))

from src.main import SafariTabCapture

# Capture
capturer = SafariTabCapture()
result = capturer.run(formats=['markdown'])

if result['success']:
    # Read markdown
    with open(result['output_files']['markdown']) as f:
        content = f.read()
    
    # Create email
    msg = MIMEMultipart()
    msg['From'] = 'you@example.com'
    msg['To'] = 'recipient@example.com'
    msg['Subject'] = f"Weekly Research Report - {result['timestamp']}"
    
    msg.attach(MIMEText(content, 'plain'))
    
    # Send
    server = smtplib.SMTP('smtp.gmail.com', 587)
    server.starttls()
    server.login('you@example.com', 'your_password')
    server.send_message(msg)
    server.quit()
    
    print("✓ Email sent")
```

---

## Installation

All examples require the main Session Viewer project:

```bash
cd /path/to/session-viewer

# Make scripts executable
chmod +x examples/*.sh

# No additional dependencies for bash scripts
# Python scripts use the main project's dependencies
```

For PDF generation in Python examples:
```bash
pip install weasyprint markdown
```

---

## Customization

Feel free to modify these examples for your needs:

1. **Change output locations**
   ```bash
   # In bash scripts, modify:
   BACKUP_DIR="$HOME/your/custom/path"
   
   # In Python scripts, modify:
   base_dir = Path("~/your/custom/path")
   ```

2. **Adjust processing settings**
   ```python
   capturer = SafariTabCapture(
       output_dir="output",
       max_workers=10,    # More parallel processing
       timeout=90         # Longer timeout for slow pages
   )
   ```

3. **Change formats**
   ```python
   # Only Markdown
   result = capturer.run(formats=['markdown'])
   
   # All formats
   result = capturer.run(formats=['markdown', 'pdf', 'json'])
   ```

---

## Scheduling with Cron

### Edit Crontab

```bash
crontab -e
```

### Example Schedules

```bash
# Daily backup at 6 PM
0 18 * * * /path/to/examples/daily_backup.sh

# Weekly archive every Friday at 6 PM
0 18 * * 5 /path/to/examples/weekly_archive.sh

# Research session capture every weekday at 5 PM
0 17 * * 1-5 /path/to/examples/research_session.py --topic "Daily Work" --auto

# Monthly comprehensive archive (1st of month, 11 PM)
0 23 1 * * /path/to/examples/daily_backup.sh
```

### View Scheduled Jobs

```bash
crontab -l
```

---

## Tips

1. **Test First**: Run examples manually before scheduling
2. **Check Logs**: Redirect output to log files:
   ```bash
   0 18 * * * /path/to/daily_backup.sh >> ~/logs/safari_backup.log 2>&1
   ```
3. **Absolute Paths**: Use full paths in cron jobs
4. **Permissions**: Ensure Safari automation is allowed
5. **Storage**: Monitor disk space for archives

---

## Contributing

Have a useful example? Submit a pull request!

**Guidelines:**
- Include clear comments
- Add usage instructions
- Test on macOS 10.15+
- Follow existing style

---

## Support

For issues with examples:
1. Check main documentation: [DOCUMENTATION.md](../DOCUMENTATION.md)
2. Review FAQ: [FAQ.md](../FAQ.md)
3. Verify prerequisites are met
4. Run with verbose output: `--verbose` flag

---

**Version:** 1.0  
**Last Updated:** 2025-11-19
