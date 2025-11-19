# Testing Safari Session Viewer Extension

After building in Xcode, follow these steps to test:

## 1. Enable the Extension

1. **Run the app in Xcode** (Cmd+R or click ▶️)
2. **Safari opens automatically**
3. Go to **Safari > Settings > Extensions**
4. Find **"Safari Session Viewer"** and enable it
5. Check the box to enable it

## 2. Test Basic Functionality

### Test 1: Open the Session Viewer
1. Look for the extension icon in Safari's toolbar
2. Click the icon
3. Click **"Show Windows Sessions"**
4. A new tab should open showing all your windows and tabs

### Test 2: Verify Screenshots
1. In the session viewer, you should see:
   - All your open Safari windows listed
   - All tabs within each window
   - Screenshot previews for each tab (or "Capturing..." for new tabs)
2. If you see "Capturing...", wait 2-5 seconds
3. The page should auto-refresh with screenshots

### Test 3: Per-Window Refresh
1. Open a new tab in one of your Safari windows
2. In the session viewer, find that window
3. Click the **"↻ Refresh Window"** button in that window's header
4. The new tab should appear in that window only

### Test 4: Global Refresh
1. Open several new tabs across different windows
2. Click the **"Refresh"** button at the top
3. All windows should update with the new tabs

### Test 5: Click to Switch
1. In the session viewer, click any tab card
2. Safari should switch to that tab and bring its window to front
3. The session viewer tab should close

### Test 6: Keyboard Shortcut
1. Press **Cmd+Shift+S**
2. The session viewer should open

## 3. Verify Features

✅ **Screenshot Capture:**
- Open some new tabs with different websites
- Wait for them to load
- Open session viewer
- Screenshots should appear (or "Capturing..." then auto-refresh)

✅ **Window-Level Refresh:**
- Each window has "↻ Refresh Window" button in top-right
- Click it to refresh just that window

✅ **Global Refresh:**
- "Refresh" button at top refreshes everything

✅ **Hover Zoom:**
- Hover over a tab card for 1 second
- It should zoom slightly

✅ **Tab Count:**
- Each window shows tab count (e.g., "8 tabs • Normal")

## 4. Check Console for Logs

1. In the session viewer page, press **Cmd+Option+C** (or right-click > Inspect Element)
2. Go to the **Console** tab
3. You should see logs like:
   ```
   Safari Session Viewer background script loaded
   Capturing screenshots for N tabs...
   Successfully captured X screenshots (Y failed)
   ```

## 5. Known Limitations to Verify

These are **expected** behaviors:

❌ **Cannot capture:**
- Safari internal pages (about:, safari-web-extension://)
- These will show favicon or "No preview available"

✅ **Can capture:**
- Regular websites (google.com, github.com, etc.)
- Most web pages

## 6. Troubleshooting

### Extension icon not visible
- Check Safari > Settings > Extensions
- Make sure "Safari Session Viewer" is enabled
- Restart Safari if needed

### Screenshots not appearing
- Wait 2-5 seconds for auto-refresh
- Check console for errors
- Try clicking "Refresh" button

### Build errors in Xcode
- Make sure signing is configured (Signing & Capabilities tab)
- Select "Automatically manage signing"
- Choose your Team or "None"

## 7. Success Criteria

✅ Extension builds without errors
✅ Extension appears in Safari Settings > Extensions
✅ Extension icon visible in toolbar
✅ Session viewer opens and shows windows/tabs
✅ Screenshots appear for most tabs
✅ Per-window refresh works
✅ Global refresh works
✅ Clicking tabs switches to them
✅ Keyboard shortcut (Cmd+Shift+S) works

---

**If all tests pass, the extension is working perfectly!** 🎉
