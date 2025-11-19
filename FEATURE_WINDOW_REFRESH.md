# Feature: Per-Window Refresh

## What's New

Each window section now has its own **"↻ Refresh Window"** button in addition to the global refresh button at the top.

## Benefits

### Before (Global Refresh Only):
- Had to refresh ALL windows and tabs to see changes in one window
- Slow if you have many windows/tabs open
- Lost your scroll position

### After (Per-Window Refresh):
- ✅ Refresh individual windows independently
- ✅ Faster - only updates one window's tabs
- ✅ Keeps scroll position for other windows
- ✅ Still have global refresh for updating everything

## How to Use

### Per-Window Refresh
1. Open the session viewer
2. Find the window you want to refresh
3. Click the **"↻ Refresh Window"** button in that window's header
4. Only that window's tabs will be updated

### Global Refresh
- Click the **"Refresh"** button at the top (as before)
- All windows and tabs will be updated

## What Gets Updated

When you refresh a window:
- ✅ Tab list (new tabs, closed tabs, reordered tabs)
- ✅ Tab titles and URLs
- ✅ Tab count in window info
- ✅ Missing screenshots are captured automatically

## Visual Design

The per-window refresh button:
- Located in the top-right of each window section
- Subtle gray background (doesn't distract)
- Blue hover effect (matches global style)
- Icon: ↻ (circular arrow)

## Use Cases

### Example 1: Working in One Window
You're working in Window 1 and opened/closed several tabs:
- Click **"↻ Refresh Window"** on Window 1 only
- Window 1 updates immediately
- Other windows stay as-is (no unnecessary updates)

### Example 2: Multiple Browser Windows
You have:
- Window 1: Work tabs (15 tabs)
- Window 2: Personal tabs (20 tabs)
- Window 3: Research tabs (30 tabs)

You only changed tabs in Window 2:
- Click **"↻ Refresh Window"** on Window 2
- Fast refresh (only 20 tabs updated)
- Windows 1 and 3 unchanged

### Example 3: Full Update Needed
You've made changes across multiple windows:
- Click the global **"Refresh"** button at top
- All windows update together

## Implementation Details

### Files Modified:
- ✅ `Safari_Session_Viewer.safariextension/sessions.css`
- ✅ `Safari_Session_Viewer.safariextension/sessions.js`
- ✅ `Chrome_Session_Viewer/sessions.css`
- ✅ `Chrome_Session_Viewer/sessions.js`

### New CSS Classes:
- `.window-header-left` - Left side of window header
- `.window-refresh-btn` - Per-window refresh button

### New JavaScript Function:
- `refreshWindow(windowId)` - Refreshes a specific window

### How It Works:
1. Button stores window ID in data attribute
2. Clicking button calls `refreshWindow(windowId)`
3. Function queries browser API for that window's current state
4. Updates only that window's DOM section
5. Captures missing screenshots for that window's tabs
6. Auto-refreshes if new screenshots were captured

## Performance

### Per-Window Refresh:
- Updates: ~1-50 tabs (depending on window)
- Time: < 1 second (instant for cached screenshots)
- Network: Only fetches data for one window

### Global Refresh:
- Updates: All tabs across all windows
- Time: 1-5 seconds (depending on total tabs)
- Network: Fetches data for all windows

## Testing the Feature

After you build the Safari extension (or reload Chrome extension):

1. **Open the session viewer**
2. **Look for the refresh button** in each window's header (top-right)
3. **Open a new tab** in one of your windows
4. **Click that window's refresh button**
5. **Verify** the new tab appears in that window only

## Keyboard Support

Currently mouse-click only. Could add keyboard shortcuts in future:
- Global refresh: `Cmd+R` or `F5`
- Window refresh: `Cmd+Shift+R` (per-window)

## Future Enhancements

Potential additions:
- Per-tab refresh button
- Auto-refresh toggle (refresh every N seconds)
- Refresh animation/spinner
- Undo refresh (restore previous state)
- Refresh notification count

---

**Note**: This feature is available in both Safari and Chrome/Edge versions!
