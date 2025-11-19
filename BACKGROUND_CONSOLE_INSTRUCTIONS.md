# How to View Background Script Console in Safari

The background script logs are NOT in the popup console. You need to access the service worker console:

## Method 1: Safari Developer Menu

1. **Enable Developer Menu** (if not already enabled):
   - Safari → Preferences → Advanced
   - Check "Show Develop menu in menu bar"

2. **Access Background Console**:
   - Develop menu → Web Extension Background Pages → Safari Session Viewer
   - This will open a separate console window showing background script logs

## Method 2: Safari Extension Builder

1. Open Safari
2. Develop → Show Extension Builder (or Safari menu → Preferences → Extensions → Click the extension)
3. Click "Inspect Background Page" button

## What You Should See

Once you have the background console open, you should see logs like:

```
=== Safari Session Viewer background script loaded ===
=== Timestamp: 12:34:56 PM
[KEEPALIVE] Starting keep-alive heartbeat
[KEEPALIVE] Heartbeat: 12:34:56 PM
[BACKGROUND] Received captureAllTabs request for 349 tabs
[BACKGROUND] Starting background capture process...
[BACKGROUND] About to call captureAllTabsInBatches...
[BATCH] captureAllTabsInBatches called with 349 tab IDs
[BATCH] Grouping tabs by window...
```

## If you don't see background logs:

The service worker might be terminating immediately. The keep-alive heartbeat should prevent this.
