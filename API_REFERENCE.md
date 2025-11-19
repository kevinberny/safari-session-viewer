# Session Viewer - API Reference

Complete API documentation for developers integrating or extending Session Viewer.

---

## Table of Contents

1. [Python API](#python-api)
   - [SafariTabCapture](#safaritabcapture)
   - [WebarchiveGenerator](#webarchivegenerator)
   - [DocumentGenerator](#documentgenerator)
2. [Browser Extension API](#browser-extension-api)
   - [Background Messages](#background-messages)
   - [Storage API](#storage-api)
   - [Tab Management](#tab-management)
3. [Data Structures](#data-structures)
4. [Error Handling](#error-handling)
5. [Extension Points](#extension-points)

---

## Python API

### SafariTabCapture

Main orchestrator class for capturing and processing Safari tabs.

#### Constructor

```python
SafariTabCapture(
    output_dir: str = "output",
    max_workers: int = 5,
    timeout: int = 30
)
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `output_dir` | `str` | `"output"` | Base directory for output files |
| `max_workers` | `int` | `5` | Maximum parallel processing workers |
| `timeout` | `int` | `30` | Timeout in seconds for page capture |

**Example:**

```python
from src.main import SafariTabCapture

capturer = SafariTabCapture(
    output_dir="my_captures",
    max_workers=10,
    timeout=60
)
```

#### Methods

##### `get_safari_tabs()`

Fetch all open Safari tabs using AppleScript.

```python
def get_safari_tabs() -> Dict[str, Any]
```

**Returns:**

```python
{
    'timestamp': str,  # ISO format timestamp
    'tabs': [
        {
            'windowNum': int,
            'tabNum': int,
            'title': str,
            'url': str
        },
        ...
    ]
}
```

**Raises:**
- `RuntimeError`: If AppleScript fails or returns invalid data

**Example:**

```python
capturer = SafariTabCapture()
data = capturer.get_safari_tabs()

print(f"Captured at: {data['timestamp']}")
print(f"Total tabs: {len(data['tabs'])}")

for tab in data['tabs']:
    print(f"[{tab['windowNum']}:{tab['tabNum']}] {tab['title']}")
```

##### `process_tabs(tabs)`

Process a list of tabs to create webarchives and thumbnails.

```python
def process_tabs(tabs: List[Dict]) -> List[Dict]
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `tabs` | `List[Dict]` | List of tab dictionaries from `get_safari_tabs()` |

**Returns:**

List of processing results (see [Data Structures](#data-structures))

**Example:**

```python
capturer = SafariTabCapture()
data = capturer.get_safari_tabs()

# Process all tabs
results = capturer.process_tabs(data['tabs'])

# Process filtered tabs
github_tabs = [t for t in data['tabs'] if 'github.com' in t['url']]
results = capturer.process_tabs(github_tabs)
```

##### `generate_documents(results, timestamp, formats)`

Generate output documents from processing results.

```python
def generate_documents(
    results: List[Dict],
    timestamp: str,
    formats: List[str] = ['markdown']
) -> Dict[str, str]
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `results` | `List[Dict]` | Required | Processing results from `process_tabs()` |
| `timestamp` | `str` | Required | Timestamp from `get_safari_tabs()` |
| `formats` | `List[str]` | `['markdown']` | Output formats: `['markdown', 'pdf', 'json']` |

**Returns:**

```python
{
    'markdown': str,  # Path to .md file (if requested)
    'pdf': str,       # Path to .pdf file (if requested)
    'json': str       # Path to .json file (if requested)
}
```

**Example:**

```python
capturer = SafariTabCapture()
data = capturer.get_safari_tabs()
results = capturer.process_tabs(data['tabs'])

# Generate multiple formats
files = capturer.generate_documents(
    results,
    data['timestamp'],
    formats=['markdown', 'pdf', 'json']
)

print(f"Markdown: {files['markdown']}")
print(f"PDF: {files['pdf']}")
print(f"JSON: {files['json']}")
```

##### `run(formats)`

Run the complete capture pipeline (convenience method).

```python
def run(formats: List[str] = ['markdown']) -> Dict[str, Any]
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `formats` | `List[str]` | `['markdown']` | Output formats to generate |

**Returns:**

```python
{
    'success': bool,
    'timestamp': str,          # Only if success
    'total_tabs': int,         # Only if success
    'successful': int,         # Only if success
    'output_files': Dict[str, str],  # Only if success
    'error': str               # Only if failure
}
```

**Example:**

```python
capturer = SafariTabCapture()
result = capturer.run(formats=['markdown', 'pdf'])

if result['success']:
    print(f"✓ Captured {result['successful']}/{result['total_tabs']} tabs")
    for fmt, path in result['output_files'].items():
        print(f"  {fmt}: {path}")
else:
    print(f"✗ Failed: {result['error']}")
```

---

### WebarchiveGenerator

Generate web archives and thumbnails using macOS native tools.

#### Constructor

```python
WebarchiveGenerator(
    output_dir: str = "output",
    timeout: int = 30
)
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `output_dir` | `str` | `"output"` | Base directory for output |
| `timeout` | `int` | `30` | Timeout for `webarchiver` command |

**Example:**

```python
from src.webarchive_gen import WebarchiveGenerator

generator = WebarchiveGenerator(
    output_dir="archives",
    timeout=60
)
```

#### Methods

##### `create_webarchive(url, output_name)`

Create a web archive from a URL.

```python
def create_webarchive(url: str, output_name: str) -> Dict[str, Any]
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `url` | `str` | URL to archive |
| `output_name` | `str` | Base filename (without .webarchive extension) |

**Returns:**

```python
{
    'success': bool,
    'path': str or None,    # Full path if successful
    'error': str or None    # Error message if failed
}
```

**Example:**

```python
generator = WebarchiveGenerator()

result = generator.create_webarchive(
    url="https://github.com",
    output_name="github_homepage"
)

if result['success']:
    print(f"Created: {result['path']}")
else:
    print(f"Failed: {result['error']}")
```

##### `generate_thumbnail(webarchive_path, output_name, size)`

Generate a thumbnail from a webarchive.

```python
def generate_thumbnail(
    webarchive_path: str,
    output_name: str,
    size: int = 1920
) -> Dict[str, Any]
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `webarchive_path` | `str` | Required | Path to .webarchive file |
| `output_name` | `str` | Required | Base filename (without .png extension) |
| `size` | `int` | `1920` | Thumbnail width in pixels |

**Returns:**

```python
{
    'success': bool,
    'path': str or None,
    'error': str or None
}
```

**Example:**

```python
generator = WebarchiveGenerator()

# Create webarchive first
archive = generator.create_webarchive(
    "https://example.com",
    "example"
)

if archive['success']:
    # Generate thumbnail
    thumb = generator.generate_thumbnail(
        archive['path'],
        "example",
        size=1920
    )
    
    if thumb['success']:
        print(f"Thumbnail: {thumb['path']}")
```

##### `process_tab(url, title, window_num, tab_num)`

Process a single tab (webarchive + thumbnail).

```python
def process_tab(
    url: str,
    title: str,
    window_num: int,
    tab_num: int
) -> Dict[str, Any]
```

**Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| `url` | `str` | Tab URL |
| `title` | `str` | Tab title |
| `window_num` | `int` | Window number |
| `tab_num` | `int` | Tab number within window |

**Returns:**

See [Processing Result](#processing-result) in Data Structures.

**Example:**

```python
generator = WebarchiveGenerator()

result = generator.process_tab(
    url="https://github.com",
    title="GitHub",
    window_num=1,
    tab_num=1
)

print(f"Webarchive: {result['webarchive']['success']}")
print(f"Thumbnail: {result['thumbnail']['success']}")
```

##### `process_tabs_parallel(tabs, max_workers)`

Process multiple tabs in parallel.

```python
def process_tabs_parallel(
    tabs: List[Dict],
    max_workers: int = 5
) -> List[Dict]
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `tabs` | `List[Dict]` | Required | List of tab dicts with `url`, `title`, `windowNum`, `tabNum` |
| `max_workers` | `int` | `5` | Number of parallel workers |

**Returns:**

List of processing results, sorted by window and tab number.

**Example:**

```python
generator = WebarchiveGenerator()

tabs = [
    {'url': 'https://github.com', 'title': 'GitHub', 
     'windowNum': 1, 'tabNum': 1},
    {'url': 'https://stackoverflow.com', 'title': 'Stack Overflow',
     'windowNum': 1, 'tabNum': 2},
]

results = generator.process_tabs_parallel(tabs, max_workers=2)

for result in results:
    print(f"{result['title']}: "
          f"Archive={result['webarchive']['success']}, "
          f"Thumb={result['thumbnail']['success']}")
```

---

### DocumentGenerator

Generate Markdown, PDF, and JSON documents from processing results.

#### Constructor

```python
DocumentGenerator(output_dir: str = "output")
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `output_dir` | `str` | `"output"` | Base directory for output files |

**Example:**

```python
from src.document_gen import DocumentGenerator

doc_gen = DocumentGenerator(output_dir="documents")
```

#### Methods

##### `generate_markdown(results, timestamp, output_filename, embed_images)`

Generate a Markdown document.

```python
def generate_markdown(
    results: List[Dict],
    timestamp: str,
    output_filename: str = "safari_tabs_preview.md",
    embed_images: bool = False
) -> str
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `results` | `List[Dict]` | Required | Processing results |
| `timestamp` | `str` | Required | Capture timestamp |
| `output_filename` | `str` | `"safari_tabs_preview.md"` | Output filename |
| `embed_images` | `bool` | `False` | Embed images as base64 (not yet implemented) |

**Returns:**

Path to generated Markdown file (string).

**Example:**

```python
doc_gen = DocumentGenerator()

md_path = doc_gen.generate_markdown(
    results=processing_results,
    timestamp="2025-11-19 14:30:00",
    output_filename="my_tabs.md"
)

print(f"Markdown created: {md_path}")
```

##### `generate_pdf(markdown_path, output_filename)`

Generate a PDF from a Markdown file.

```python
def generate_pdf(
    markdown_path: str,
    output_filename: str = "safari_tabs_preview.pdf"
) -> str
```

**Requires:** `weasyprint` and `markdown` packages

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `markdown_path` | `str` | Required | Path to Markdown file |
| `output_filename` | `str` | `"safari_tabs_preview.pdf"` | Output filename |

**Returns:**

Path to generated PDF file (string).

**Raises:**
- `ImportError`: If weasyprint or markdown not installed

**Example:**

```python
doc_gen = DocumentGenerator()

# Generate Markdown first
md_path = doc_gen.generate_markdown(results, timestamp)

# Convert to PDF
pdf_path = doc_gen.generate_pdf(
    markdown_path=md_path,
    output_filename="my_tabs.pdf"
)

print(f"PDF created: {pdf_path}")
```

##### `generate_summary_json(results, timestamp, output_filename)`

Generate a JSON summary of processing results.

```python
def generate_summary_json(
    results: List[Dict],
    timestamp: str,
    output_filename: str = "processing_summary.json"
) -> str
```

**Parameters:**

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `results` | `List[Dict]` | Required | Processing results |
| `timestamp` | `str` | Required | Capture timestamp |
| `output_filename` | `str` | `"processing_summary.json"` | Output filename |

**Returns:**

Path to generated JSON file (string).

**Example:**

```python
doc_gen = DocumentGenerator()

json_path = doc_gen.generate_summary_json(
    results=processing_results,
    timestamp="2025-11-19 14:30:00",
    output_filename="summary.json"
)

# Read the summary
import json
with open(json_path) as f:
    summary = json.load(f)

print(f"Total tabs: {summary['total_tabs']}")
print(f"Successful: {summary['successful_archives']}")
print(f"Failed: {len(summary['failed_tabs'])}")
```

---

## Browser Extension API

### Background Messages

Send messages to background script for screenshot operations.

#### Capture Single Tab

```javascript
chrome.runtime.sendMessage({
  action: 'captureTab',
  tabId: 123
}, (response) => {
  if (response.screenshot) {
    console.log('Screenshot captured');
    // response.screenshot is base64 PNG data
  } else {
    console.log('Capture failed');
  }
});
```

**Message:**

| Field | Type | Description |
|-------|------|-------------|
| `action` | `string` | Must be `"captureTab"` |
| `tabId` | `number` | Tab ID to capture |

**Response:**

| Field | Type | Description |
|-------|------|-------------|
| `screenshot` | `string` or `null` | Base64 PNG data if successful, null if failed |

#### Batch Capture Multiple Tabs

```javascript
chrome.runtime.sendMessage({
  action: 'captureAllTabs',
  tabIds: [1, 2, 3, 4, 5]
}, (response) => {
  console.log(`Captured: ${response.captured}`);
  console.log(`Failed: ${response.failed}`);
});
```

**Message:**

| Field | Type | Description |
|-------|------|-------------|
| `action` | `string` | Must be `"captureAllTabs"` |
| `tabIds` | `number[]` | Array of tab IDs to capture |

**Response:**

| Field | Type | Description |
|-------|------|-------------|
| `success` | `boolean` | Whether operation completed |
| `captured` | `number` | Number of successfully captured tabs |
| `failed` | `number` | Number of failed captures |
| `error` | `string` | Error message (only if success=false) |

---

### Storage API

Screenshots are stored using `chrome.storage.local` with key format: `screenshot_{tabId}`

#### Get Screenshot

```javascript
const tabId = 123;
const key = `screenshot_${tabId}`;

chrome.storage.local.get(key, (result) => {
  const screenshot = result[key];
  if (screenshot) {
    // Use screenshot (base64 PNG)
    img.src = screenshot;
  }
});
```

#### Store Screenshot

```javascript
const tabId = 123;
const screenshot = 'data:image/png;base64,...';

chrome.storage.local.set({
  [`screenshot_${tabId}`]: screenshot
}, () => {
  console.log('Screenshot stored');
});
```

#### Remove Screenshot

```javascript
const tabId = 123;

chrome.storage.local.remove(`screenshot_${tabId}`, () => {
  console.log('Screenshot removed');
});
```

#### Clear All Screenshots

```javascript
chrome.storage.local.get(null, (items) => {
  const keys = Object.keys(items)
    .filter(k => k.startsWith('screenshot_'));
  
  chrome.storage.local.remove(keys, () => {
    console.log(`Cleared ${keys.length} screenshots`);
  });
});
```

#### Check Storage Usage

```javascript
chrome.storage.local.getBytesInUse(null, (bytes) => {
  const mb = (bytes / 1024 / 1024).toFixed(2);
  console.log(`Storage: ${mb} MB`);
});
```

---

### Tab Management

#### Get All Windows and Tabs

```javascript
const windows = await chrome.windows.getAll({ populate: true });

windows.forEach(window => {
  console.log(`Window ${window.id}: ${window.tabs.length} tabs`);
  window.tabs.forEach(tab => {
    console.log(`  [${tab.id}] ${tab.title}`);
  });
});
```

#### Switch to Tab

```javascript
async function switchToTab(tabId, windowId) {
  // Activate tab
  await chrome.tabs.update(tabId, { active: true });
  
  // Focus window
  await chrome.windows.update(windowId, { focused: true });
}
```

#### Capture Visible Tab

```javascript
const screenshot = await chrome.tabs.captureVisibleTab(windowId, {
  format: 'png'  // or 'jpeg'
});

// screenshot is base64 data URL
```

---

## Data Structures

### Tab Object

From `get_safari_tabs()`:

```python
{
    'windowNum': int,      # Window number (1-indexed)
    'tabNum': int,         # Tab number within window (1-indexed)
    'title': str,          # Tab title
    'url': str             # Tab URL
}
```

### Processing Result

From `process_tab()` or `process_tabs_parallel()`:

```python
{
    'window': int,         # Window number
    'tab': int,            # Tab number
    'url': str,            # Tab URL
    'title': str,          # Tab title
    'webarchive': {
        'success': bool,
        'path': str or None,
        'error': str or None
    },
    'thumbnail': {
        'success': bool,
        'path': str or None,
        'error': str or None
    }
}
```

### Run Result

From `SafariTabCapture.run()`:

**Success:**
```python
{
    'success': True,
    'timestamp': str,
    'total_tabs': int,
    'successful': int,
    'output_files': {
        'markdown': str,  # Path (if requested)
        'pdf': str,       # Path (if requested)
        'json': str       # Path (if requested)
    }
}
```

**Failure:**
```python
{
    'success': False,
    'error': str,
    'output_files': {}
}
```

---

## Error Handling

### Python API Errors

```python
from src.main import SafariTabCapture

try:
    capturer = SafariTabCapture()
    result = capturer.run()
    
    if not result['success']:
        print(f"Error: {result['error']}")
        
except RuntimeError as e:
    # AppleScript errors
    print(f"Runtime error: {e}")
    
except subprocess.TimeoutExpired:
    # webarchiver timeout
    print("Timeout capturing pages")
    
except Exception as e:
    # Other errors
    print(f"Unexpected error: {e}")
```

### Extension Error Handling

```javascript
// Message passing errors
chrome.runtime.sendMessage({
  action: 'captureTab',
  tabId: 123
}, (response) => {
  if (chrome.runtime.lastError) {
    console.error('Message error:', chrome.runtime.lastError);
    return;
  }
  
  if (!response.screenshot) {
    console.log('Capture failed');
  }
});

// Storage errors
chrome.storage.local.set({key: value}, () => {
  if (chrome.runtime.lastError) {
    console.error('Storage error:', chrome.runtime.lastError);
  }
});

// Tab API errors
try {
  await chrome.tabs.update(tabId, {active: true});
} catch (error) {
  console.error('Tab error:', error);
  // Tab may have been closed
}
```

---

## Extension Points

### Custom Processing

Subclass `WebarchiveGenerator` to customize processing:

```python
from src.webarchive_gen import WebarchiveGenerator

class CustomGenerator(WebarchiveGenerator):
    def process_tab(self, url, title, window_num, tab_num):
        # Add custom pre-processing
        if 'skip-this-domain.com' in url:
            return self._skip_result(url, title)
        
        # Call parent method
        result = super().process_tab(url, title, window_num, tab_num)
        
        # Add custom post-processing
        if result['webarchive']['success']:
            self._extract_metadata(result)
        
        return result
    
    def _skip_result(self, url, title):
        return {
            'url': url,
            'title': title,
            'webarchive': {'success': False, 'path': None, 'error': 'Skipped'},
            'thumbnail': {'success': False, 'path': None, 'error': 'Skipped'}
        }
    
    def _extract_metadata(self, result):
        # Custom metadata extraction
        pass
```

### Custom Document Generation

Subclass `DocumentGenerator`:

```python
from src.document_gen import DocumentGenerator

class CustomDocGenerator(DocumentGenerator):
    def generate_markdown(self, results, timestamp, **kwargs):
        # Call parent
        md_path = super().generate_markdown(results, timestamp, **kwargs)
        
        # Add custom sections
        self._add_statistics(md_path, results)
        self._add_index(md_path, results)
        
        return md_path
    
    def _add_statistics(self, md_path, results):
        # Add custom statistics
        with open(md_path, 'a') as f:
            f.write("\n## Custom Statistics\n\n")
            # ... add stats
    
    def _add_index(self, md_path, results):
        # Add custom index
        pass
```

### Extension Message Handlers

Add custom message handlers in `background.js`:

```javascript
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'customAction') {
    // Your custom handler
    handleCustomAction(message).then(result => {
      sendResponse({success: true, data: result});
    }).catch(error => {
      sendResponse({success: false, error: error.message});
    });
    return true; // Async response
  }
  
  // ... existing handlers
});

async function handleCustomAction(message) {
  // Your custom logic
}
```

---

## Complete Example

```python
#!/usr/bin/env python3
"""Complete example using all APIs."""

from src.main import SafariTabCapture
from src.webarchive_gen import WebarchiveGenerator
from src.document_gen import DocumentGenerator

def main():
    # Initialize
    capturer = SafariTabCapture(
        output_dir="my_output",
        max_workers=8,
        timeout=60
    )
    
    # Get tabs
    print("Fetching tabs...")
    data = capturer.get_safari_tabs()
    print(f"Found {len(data['tabs'])} tabs")
    
    # Filter tabs (optional)
    important_tabs = [
        tab for tab in data['tabs']
        if any(domain in tab['url'] for domain in ['github.com', 'stackoverflow.com'])
    ]
    
    print(f"Processing {len(important_tabs)} important tabs...")
    
    # Process
    results = capturer.process_tabs(important_tabs)
    
    # Generate documents
    files = capturer.generate_documents(
        results,
        data['timestamp'],
        formats=['markdown', 'pdf', 'json']
    )
    
    # Report
    successful = sum(1 for r in results if r['webarchive']['success'])
    print(f"\nComplete: {successful}/{len(important_tabs)} successful")
    print(f"Markdown: {files['markdown']}")
    print(f"PDF: {files['pdf']}")
    print(f"JSON: {files['json']}")

if __name__ == "__main__":
    main()
```

---

**Version:** 1.0  
**Last Updated:** 2025-11-19
