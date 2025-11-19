# Usage Examples - Real-World Scenarios

This document provides practical, real-world examples of using Session Viewer tools.

---

## Scenario 1: Daily Tab Archive for Research

**Problem:** You're researching a topic and want to archive all your research tabs at the end of each day.

**Solution:**

```bash
# Create a daily archive script
cat > ~/bin/archive_research.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d)
python3 /path/to/src/main.py \
    --format markdown pdf \
    --output "$HOME/Documents/Research/$DATE" \
    --workers 10
EOF

chmod +x ~/bin/archive_research.sh

# Schedule to run at 6 PM daily
crontab -e
# Add: 0 18 * * * ~/bin/archive_research.sh
```

**Result:** Every day at 6 PM, all Safari tabs are archived to `~/Documents/Research/YYYYMMDD/` with both Markdown and PDF formats.

---

## Scenario 2: Project-Specific Tab Capture

**Problem:** You have multiple projects with tabs open, and want to archive only tabs related to a specific project.

**Solution:**

```python
#!/usr/bin/env python3
# archive_project.py
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'src'))

from main import SafariTabCapture
from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator

# Configuration
PROJECT_DOMAINS = ['github.com', 'stackoverflow.com', 'docs.python.org']
PROJECT_NAME = 'python_project'

# Get and filter tabs
capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

project_tabs = [
    tab for tab in tab_data['tabs']
    if any(domain in tab['url'] for domain in PROJECT_DOMAINS)
]

# Process
generator = WebarchiveGenerator(output_dir=f'output/{PROJECT_NAME}')
results = generator.process_tabs_parallel(project_tabs)

# Generate document
doc_gen = DocumentGenerator(output_dir=f'output/{PROJECT_NAME}')
md_path = doc_gen.generate_markdown(
    results,
    tab_data['timestamp'],
    output_filename=f"{PROJECT_NAME}_tabs.md"
)

print(f"Archived {len(project_tabs)} tabs for {PROJECT_NAME}")
print(f"Document: {md_path}")
```

**Usage:**
```bash
python3 archive_project.py
```

---

## Scenario 3: Weekly Tab Review

**Problem:** You want to review all tabs opened during the week and decide which to keep.

**Solution:**

```bash
#!/bin/bash
# weekly_review.sh

WEEK=$(date +%Y-W%V)
OUTPUT_DIR="$HOME/Documents/Tab_Reviews/$WEEK"

# Archive current tabs
python3 src/main.py \
    --format markdown pdf \
    --output "$OUTPUT_DIR" \
    --workers 10

# Open the document
open "$OUTPUT_DIR/safari_tabs_preview.md"

echo "Weekly review saved to: $OUTPUT_DIR"
echo "Review the document and decide which tabs to keep."
```

**Workflow:**
1. Run script at end of week
2. Review generated document
3. Visit important tabs and bookmark them
4. Close unnecessary tabs

---

## Scenario 4: Browser Extension - Finding Lost Tabs

**Problem:** You have 50+ tabs open and can't find a specific tab you opened earlier.

**Solution:**

1. **Install Extension:**
   - Load `Chrome_Session_Viewer` in Chrome/Edge
   - Or install Safari version

2. **Use Visual Search:**
   - Click extension icon → "Show Windows Sessions"
   - Browse through visual previews
   - Click the tab you're looking for

3. **Use Keyboard Shortcut:**
   - Press `Cmd+Shift+S` (Mac) or `Ctrl+Shift+S` (Windows)
   - Instantly see all tabs

**Benefits:**
- Visual search is faster than reading tab titles
- See content previews before switching
- Works across multiple windows

---

## Scenario 5: Meeting Preparation

**Problem:** You need to prepare tabs for a meeting and share them with team members.

**Solution:**

```bash
#!/bin/bash
# prepare_meeting.sh

MEETING_NAME="$1"
DATE=$(date +%Y%m%d)
OUTPUT_DIR="$HOME/Documents/Meetings/$DATE-$MEETING_NAME"

# Archive tabs
python3 src/main.py \
    --format markdown pdf \
    --output "$OUTPUT_DIR" \
    --workers 10

# Generate shareable PDF
# PDF is already created, just share it
echo "Meeting tabs archived to: $OUTPUT_DIR"
echo "Share the PDF: $OUTPUT_DIR/safari_tabs_preview.pdf"
```

**Usage:**
```bash
./prepare_meeting.sh "project_kickoff"
```

**Result:** Creates a shareable PDF with all tabs that can be sent to team members.

---

## Scenario 6: Tab Organization by Window

**Problem:** You organize tabs by project in different windows and want separate archives.

**Solution:**

Use the `batch_windows.py` example:

```bash
python3 examples/batch_windows.py
```

**Result:** Creates separate documents for each window:
- `window_1.md` - Project A tabs
- `window_2.md` - Project B tabs
- `window_3.md` - Personal tabs

---

## Scenario 7: Automated Backup Before Browser Restart

**Problem:** You want to backup tabs before restarting browser or clearing cache.

**Solution:**

```bash
#!/bin/bash
# backup_before_restart.sh

BACKUP_DIR="$HOME/Documents/Safari_Backups/$(date +%Y%m%d_%H%M%S)"

python3 src/main.py \
    --format markdown json \
    --output "$BACKUP_DIR" \
    --workers 15 \
    --timeout 60

echo "Backup complete: $BACKUP_DIR"
echo "You can now safely restart Safari."
```

**Integration:**
Add to your browser restart workflow or run manually before clearing cache.

---

## Scenario 8: Research Paper Tab Collection

**Problem:** Collecting references and sources for a research paper, need organized archive.

**Solution:**

```python
#!/usr/bin/env python3
# research_collection.py
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'src'))

from main import SafariTabCapture
from webarchive_gen import WebarchiveGenerator
from document_gen import DocumentGenerator

PAPER_TOPIC = "machine_learning"  # Change to your topic

capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

# Filter research-related tabs (customize patterns)
research_keywords = ['arxiv', 'research', 'paper', 'journal', 'doi.org', 'scholar']
research_tabs = [
    tab for tab in tab_data['tabs']
    if any(kw in tab['url'].lower() or kw in (tab['title'] or '').lower() 
           for kw in research_keywords)
]

# Process with detailed output
generator = WebarchiveGenerator(output_dir=f'output/research_{PAPER_TOPIC}')
results = generator.process_tabs_parallel(research_tabs, max_workers=5)

# Generate formatted document
doc_gen = DocumentGenerator(output_dir=f'output/research_{PAPER_TOPIC}')
md_path = doc_gen.generate_markdown(
    results,
    tab_data['timestamp'],
    output_filename=f"{PAPER_TOPIC}_references.md"
)

print(f"Collected {len(research_tabs)} research tabs")
print(f"Document: {md_path}")
```

---

## Scenario 9: Client Work Tab Archive

**Problem:** Archive tabs for client work for record-keeping and billing.

**Solution:**

```bash
#!/bin/bash
# client_archive.sh

CLIENT_NAME="$1"
if [ -z "$CLIENT_NAME" ]; then
    echo "Usage: $0 <client_name>"
    exit 1
fi

DATE=$(date +%Y%m%d)
OUTPUT_DIR="$HOME/Documents/Clients/$CLIENT_NAME/$DATE"

python3 src/main.py \
    --format markdown pdf json \
    --output "$OUTPUT_DIR" \
    --workers 10

# Create a summary
echo "Client: $CLIENT_NAME" > "$OUTPUT_DIR/SUMMARY.txt"
echo "Date: $DATE" >> "$OUTPUT_DIR/SUMMARY.txt"
echo "Tabs archived: $(ls -1 $OUTPUT_DIR/webarchives/*.webarchive 2>/dev/null | wc -l)" >> "$OUTPUT_DIR/SUMMARY.txt"

echo "Client work archived to: $OUTPUT_DIR"
```

**Usage:**
```bash
./client_archive.sh "Acme_Corp"
```

---

## Scenario 10: Learning Course Tab Collection

**Problem:** Taking an online course and want to archive all course-related tabs.

**Solution:**

```python
#!/usr/bin/env python3
# course_archive.py
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent / 'src'))

COURSE_NAME = "python_basics"  # Change to your course
COURSE_DOMAINS = [
    'coursera.org',
    'udemy.com',
    'edx.org',
    'khanacademy.org'
]

capturer = SafariTabCapture()
tab_data = capturer.get_safari_tabs()

course_tabs = [
    tab for tab in tab_data['tabs']
    if any(domain in tab['url'] for domain in COURSE_DOMAINS)
    or COURSE_NAME.lower() in (tab['title'] or '').lower()
]

if course_tabs:
    generator = WebarchiveGenerator(output_dir=f'output/courses/{COURSE_NAME}')
    results = generator.process_tabs_parallel(course_tabs)
    
    doc_gen = DocumentGenerator(output_dir=f'output/courses/{COURSE_NAME}')
    md_path = doc_gen.generate_markdown(
        results,
        tab_data['timestamp'],
        output_filename=f"{COURSE_NAME}_tabs.md"
    )
    print(f"Archived {len(course_tabs)} course tabs: {md_path}")
else:
    print("No course-related tabs found.")
```

---

## Tips for Customization

### Adjust Processing Speed

**For many tabs:**
```bash
python3 src/main.py --workers 15 --timeout 60
```

**For few tabs:**
```bash
python3 src/main.py --workers 3 --timeout 30
```

### Custom Output Locations

**Organize by date:**
```bash
python3 src/main.py --output ~/Documents/Archives/$(date +%Y/%m/%d)
```

**Organize by project:**
```bash
python3 src/main.py --output ~/Projects/myproject/tab_archives
```

### Filter Tabs Programmatically

```python
# Only tabs from last hour (if you track timestamps)
recent_tabs = [tab for tab in tabs if is_recent(tab)]

# Only specific file types
pdf_tabs = [tab for tab in tabs if tab['url'].endswith('.pdf')]

# Exclude certain domains
filtered_tabs = [
    tab for tab in tabs 
    if 'social-media.com' not in tab['url']
]
```

---

## Integration Ideas

### With Note-Taking Apps

**Obsidian:**
```bash
python3 src/main.py --output /tmp/tabs
cp /tmp/tabs/safari_tabs_preview.md "$HOME/Obsidian/Safari/$(date +%Y%m%d).md"
```

**Notion:**
- Generate Markdown
- Import via Notion's Markdown import feature

**Bear:**
- Generate Markdown
- Copy into Bear note

### With Cloud Storage

**Dropbox:**
```bash
python3 src/main.py --output ~/Dropbox/Safari_Archives/$(date +%Y%m%d)
```

**iCloud:**
```bash
python3 src/main.py --output ~/Library/Mobile\ Documents/com~apple~CloudDocs/Safari_Archives/$(date +%Y%m%d)
```

### With Automation Tools

**Hazel (macOS):**
- Set up rule to process new archive files
- Automatically organize by date/project

**Keyboard Maestro:**
- Create macro to run archive script
- Assign to keyboard shortcut

**Alfred:**
- Create workflow to archive tabs
- Trigger with keyword

---

For more examples, see the [examples/](examples/) directory.

For API reference and detailed documentation, see [DOCUMENTATION.md](DOCUMENTATION.md).
