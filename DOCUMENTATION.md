# Session Viewer Suite – Comprehensive Documentation

This repository contains everything you need to visualize browser sessions and capture rich snapshots of Safari tabs. It ships with ready-to-load Chrome/Edge extensions, a Safari WebExtension that can be converted into a signed Safari app extension, and a native macOS automation pipeline that converts your open Safari tabs into Markdown/PDF reports with linked screenshots and web archives.

---

## 1. Repository Map

| Path | Purpose |
| --- | --- |
| `Chrome_Session_Viewer/` | Chromium-based WebExtension (Chrome, Edge, Brave, Arc). |
| `Safari_Session_Viewer.safariextension/` | Source WebExtension plus conversion script for a signed Safari app extension. |
| `Safari Session Viewer/` | Xcode project generated from the conversion flow (native macOS app container + extension target). |
| `src/`, `scripts/`, `capture_tabs.sh` | macOS-native Safari tab capture pipeline (AppleScript + Python orchestration + Markdown/PDF generation). |
| `install-xcode.sh`, `enable-safari-unsigned-extensions.sh`, `capture_tabs.sh` | Helper scripts for setup, conversion, and automation. |
| `README.md`, `QUICK_START.md`, `PERSISTENT_EXTENSION_GUIDE.md`, etc. | Supplementary guides for specific workflows. |

---

## 2. Feature Overview

- Unified UI that lists every open browser window and tab with live preview tiles.
- Instant tab switching by clicking a preview card or pressing the global shortcut (`Cmd+Shift+S` on macOS, `Ctrl+Shift+S` on Windows/Linux).
- Automatic screenshot capture and lifecycle management (screenshots are kept locally and cleaned up with closed tabs).
- Safari-only automation that exports every open tab into `.webarchive` bundles, PNG thumbnails, Markdown, PDF, and JSON summaries for archival or sharing.
- Helper tooling to install prerequisites (Xcode, Homebrew utilities) and convert the WebExtension to a fully signed Safari app extension.

---

## 3. Getting Started

### 3.1 Prerequisites

- **macOS 12+** if you plan to build or run the Safari automation or extension.
- **Chrome 114+ / Edge 114+** (or any Chromium-based browser) for the unpacked extension.
- **Xcode 15+ (~13 GB download)** only if you need a persistent Safari extension on Safari 17+.
- **Homebrew** with `webarchiver` installed for the Safari tab capture pipeline:
  ```bash
  brew install webarchiver
  ```
- **Python 3.9+** (ships with macOS). Optional packages for PDF export:
  ```bash
  pip install -r requirements.txt
  ```

### 3.2 Quick Decision Tree

1. **Need to try the UX fast?** Load `Chrome_Session_Viewer` in Chrome/Edge (no extra downloads).
2. **Need Safari support temporarily (development/testing)?** Use Safari’s unsigned extension mode (`enable-safari-unsigned-extensions.sh`).
3. **Need a signed Safari extension you can enable permanently?** Run `install-xcode.sh` to install Xcode and call `convert-to-safari.sh`.
4. **Need offline documentation of all Safari tabs?** Run `./capture_tabs.sh --format markdown pdf json`.

---

## 4. Browser Extensions

### 4.1 Chrome & Edge (No Build Step)

1. Open `chrome://extensions/` (or `edge://extensions/`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `Chrome_Session_Viewer` folder.
4. Pin the extension (puzzle icon → pin **Session Viewer**).
5. Click the icon and press **Show Windows Sessions** or hit `Ctrl+Shift+S`/`Cmd+Shift+S`.

**Usage Tips**
- Hover over a tab tile for a zoomed preview.
- Click **Refresh** inside the sessions page if new tabs were opened.
- Use `chrome://extensions` → reload to pick up local file edits instantly while developing.

### 4.2 Safari With Xcode (Recommended for Safari 17+)

1. Run the helper script from the repo root:
   ```bash
   ./install-xcode.sh
   ```
   - Confirms Xcode presence, opens the App Store if needed, sets the developer directory, accepts licenses, then runs the conversion.
2. Convert the WebExtension into a Safari App Extension (automatically handled by `convert-to-safari.sh`, located in `Safari_Session_Viewer.safariextension/`):
   ```bash
   cd Safari_Session_Viewer.safariextension
   ./convert-to-safari.sh
   ```
3. Open the generated Xcode project (`Safari Session Viewer/Safari Session Viewer.xcodeproj`), select the app target, and press **Cmd+R**.
4. In Safari, go to **Settings ▸ Extensions** and enable **Safari Session Viewer**.

### 4.3 Safari (Unsigned Development Mode, Safari 15–16)

1. Enable developer features: Safari ▸ Settings ▸ Advanced ▸ check **Show features for web development**.
2. In the **Develop** menu, choose **Allow Unsigned Extensions** (expires on restart).
3. Safari ▸ Settings ▸ Extensions ▸ click **+** and point to `Safari_Session_Viewer.safariextension`.
4. Enable the extension and test as usual. Re-enable unsigned extensions whenever Safari restarts.

### 4.4 Keyboard Shortcuts & In-Product Usage

- `Cmd+Shift+S` (macOS) / `Ctrl+Shift+S` (Windows/Linux): open the sessions dashboard instantly.
- Within `sessions.html`:
  - **Click** a card → the browser activates the target tab and window.
  - **Refresh** button → requests fresh tab metadata and screenshots.
  - **Delete** icons (optional, if enabled) clean up stale captured entries.

---

## 5. Safari Tab Capture Automation (CLI Pipeline)

### 5.1 Components

- `scripts/get_tabs_json.scpt` – AppleScript that enumerates Safari windows/tabs and emits structured JSON.
- `src/webarchive_gen.py` – wraps `webarchiver` and `qlmanage` to produce `.webarchive` bundles and PNG thumbnails (parallelized with `ThreadPoolExecutor`).
- `src/document_gen.py` – builds Markdown, optional PDF (via `weasyprint`), and JSON summaries with per-tab metadata.
- `src/main.py` – orchestrator class `SafariTabCapture` that stitches the whole pipeline together.
- `capture_tabs.sh` – convenience wrapper (`python3 src/main.py "$@"`).

### 5.2 Running the Pipeline

```bash
# Generate Markdown only (default)
./capture_tabs.sh

# Generate Markdown + PDF + JSON into ~/Documents/reports
./capture_tabs.sh --format markdown pdf json --output ~/Documents/reports

# Increase parallelism and verbosity
./capture_tabs.sh --workers 10 --verbose
```

What happens per run:

1. AppleScript captures `{ timestamp, tabs[] }`.
2. Tabs are processed in parallel:
   - `webarchiver -url <tab_url> -output output/webarchives/wX_tY.webarchive`
   - `qlmanage -t ...` creates `output/thumbnails/wX_tY.png`.
3. `document_gen.py` writes:
   - `safari_tabs_preview.md`
   - `safari_tabs_preview.pdf` (if `weasyprint` + `markdown` libs installed)
   - `processing_summary.json`
4. A console summary lists totals and output paths.

### 5.3 Output Layout

```
output/
├── safari_tabs_preview.md
├── safari_tabs_preview.pdf        # optional
├── processing_summary.json        # optional
├── webarchives/w1_t1.webarchive
└── thumbnails/w1_t1.png
```

### 5.4 Sample Markdown Snippet

```
# Safari Tab Previews
**Generated:** 2025-11-19 10:42:05
**Total Tabs:** 18
**Successful Archives:** 17/18
**Successful Thumbnails:** 16/18

## Window 2

### Tab 3: Cursor – AI IDE
**URL:** https://www.cursor.com/
✓ Web archive saved: `w2_t3.webarchive`
![Preview](thumbnails/w2_t3.png)
📁 Open Web Archive | 🔗 Visit Original URL
---
```

---

## 6. Architecture & Data Flow

### 6.1 Extension Runtime (Chrome/Safari)

```
Toolbar popup (popup.html/js)
        │
        ▼
Background service worker (background.js)
        │  (tab enumeration, screenshot requests)
        ▼
Sessions dashboard (sessions.html/js/css)
        │
        ▼
Browser tabs (chrome.* or browser.* APIs)
```

Key files: `manifest.json`, `popup.js`, `sessions.js`, `background.js`, `sessions.css`.

### 6.2 Safari Capture Pipeline

```
Safari windows/tabs
        │
        ▼
AppleScript (`scripts/get_tabs_json.scpt`)
        │ JSON
        ▼
`src/webarchive_gen.py`
   ├─ webarchiver  → .webarchive
   └─ qlmanage    → .png
        │
        ▼
`src/document_gen.py`
   ├─ Markdown
   ├─ PDF (optional)
   └─ JSON summary
        │
        ▼
`output/`
```

---

## 7. Usage Scenarios & Examples

- **Preview today’s workspace before closing Safari**  
  ```
  ./capture_tabs.sh --format markdown --output ~/Desktop/snapshots/$(date +%Y-%m-%d)
  open ~/Desktop/snapshots/2025-11-19/safari_tabs_preview.md
  ```
  Share the markdown (or PDF) with teammates so everyone sees the same tab context.

- **Daily archival with PDF handoff**  
  1. Schedule a cron/launchd job that runs `./capture_tabs.sh --format markdown pdf json`.
  2. Sync the `output/` folder via iCloud/Dropbox for historical search.

- **Iterate on the extension UI**  
  1. Edit `Chrome_Session_Viewer/sessions.css`.  
  2. Reload the unpacked extension (`chrome://extensions` → reload).  
  3. Open the extension popup and test with live tabs.

- **Safari conversion dry-run**  
  ```
  cd Safari_Session_Viewer.safariextension
  ./convert-to-safari.sh
  open "../Safari Session Viewer/Safari Session Viewer.xcodeproj"
  ```

---

## 8. Troubleshooting & FAQs

- **Chrome/Edge extension won’t load**  
  Ensure Developer Mode is enabled; reload the extension card; inspect the background page console for stack traces.

- **Safari refuses to enable the extension**  
  Confirm you built and ran the Xcode project once (Safari only lists extensions signed by the host app). Accept the Xcode license and restart Safari.

- **No screenshots appear in the sessions UI**  
  Browser security blocks screenshots on internal pages (`chrome://`, `edge://`, `about:`) and protected domains (Chrome Web Store). Normal web pages will render previews automatically once they finish loading.

- **`webarchiver` command not found**  
  Install via Homebrew: `brew install webarchiver`. If already installed, ensure `/usr/local/bin` or `/opt/homebrew/bin` is on your `$PATH`.

- **PDF generation fails**  
  Install the Python dependencies: `pip install weasyprint markdown`. On macOS ARM you may need `brew install pango cairo gdk-pixbuf libffi`.

- **`Allow Unsigned Extensions` greyed out in Safari**  
  Confirm **Show features for web development** is enabled under Safari ▸ Settings ▸ Advanced. Restart Safari and try again; the permission resets every time Safari restarts.

---

## 9. Reference Commands & Scripts

- `./install-xcode.sh` – verifies/installs Xcode, registers the developer directory, accepts licenses, and triggers conversion.
- `Safari_Session_Viewer.safariextension/convert-to-safari.sh` – wraps `xcrun safari-web-extension-converter`.
- `enable-safari-unsigned-extensions.sh` – helper (if included) to toggle Safari’s unsigned mode.
- `capture_tabs.sh` – entry point for the Safari capture pipeline; pass through to `src/main.py`.
- `requirements.txt` – optional Python deps (`weasyprint`, `markdown`) for PDF export.

Need more? Check `README.md` for Chrome vs Safari comparison, `QUICK_START.md` for Safari unsigned workflows, and `PERSISTENT_EXTENSION_GUIDE.md` for enabling extensions across restarts.

---

## 10. Next Steps

1. Choose your target platform (Chrome/Edge vs Safari) and follow the corresponding setup above.
2. Automate Safari tab archiving if you rely on offline documentation.
3. Customize the UI (`sessions.css`, `popup.html`, `sessions.html`) or extend the capture pipeline by editing the Python modules in `src/`.
4. Commit your changes and share the generated Markdown/PDF to capture the state of your browsing sessions at any point in time.

Happy browsing!
