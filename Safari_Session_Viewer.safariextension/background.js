// Background script for handling screenshot capture and storage

console.log('=== Safari Session Viewer background script loaded ===');
console.log('=== Timestamp:', new Date().toLocaleTimeString());

// Create thumbnail from data URL - Note: In service worker we can't use DOM
// So we need to use OffscreenCanvas if available, or skip thumbnailing in background
async function createThumbnailInBackground(dataUrl, maxWidth, maxHeight) {
  // For now, just return a smaller JPEG capture
  // Safari's service worker may not support full canvas operations
  return dataUrl;
}

// Keep the service worker alive
let keepAliveInterval;
function startKeepAlive() {
  if (keepAliveInterval) return;
  console.log('[KEEPALIVE] Starting keep-alive heartbeat');
  keepAliveInterval = setInterval(() => {
    console.log('[KEEPALIVE] Heartbeat:', new Date().toLocaleTimeString());
  }, 5000);
}

function stopKeepAlive() {
  if (keepAliveInterval) {
    console.log('[KEEPALIVE] Stopping keep-alive heartbeat');
    clearInterval(keepAliveInterval);
    keepAliveInterval = null;
  }
}

// Listen for messages from the sessions page
// Use Promise return instead of sendResponse for better compatibility
browser.runtime.onMessage.addListener((message, sender) => {
  console.log('Background received message:', message.action);

  if (message.action === 'ping') {
    console.log('Ping received, responding with pong');
    return Promise.resolve({ pong: true });
  } else if (message.action === 'saveSession') {
    console.log('[SAVE] Received saveSession request');

    const sessionData = message.sessionData;
    const jsonString = JSON.stringify(sessionData, null, 2);
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').substring(0, 19);
    const filename = `safari-session-${timestamp}.json`;

    console.log('[SAVE] Creating blob...');
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    console.log('[SAVE] Initiating download:', filename);

    return browser.downloads.download({
      url: url,
      filename: filename,
      saveAs: false
    }).then(downloadId => {
      console.log('[SAVE] Download started, ID:', downloadId);
      URL.revokeObjectURL(url);
      return { success: true, filename: filename };
    }).catch(error => {
      console.error('[SAVE] Download failed:', error);
      URL.revokeObjectURL(url);
      return { success: false, error: error.message };
    });
  } else if (message.action === 'captureTab') {
    console.log('Received captureTab request for tab', message.tabId);
    return captureTabScreenshot(message.tabId)
      .then(screenshot => ({ screenshot }))
      .catch(error => {
        console.error('Error capturing tab:', error);
        return { screenshot: null };
      });
  } else if (message.action === 'captureAllTabs') {
    console.log(`[BACKGROUND] Received captureAllTabs request for ${message.tabIds.length} tabs`);
    console.log(`[BACKGROUND] First 5 tab IDs:`, message.tabIds.slice(0, 5));

    // Start the capture process in the background
    // Return immediately to avoid timeout
    console.log('[BACKGROUND] Starting background capture process...');

    // Start keep-alive to prevent service worker from sleeping
    startKeepAlive();

    // Start capture immediately with error handling
    (async () => {
      try {
        console.log('[BACKGROUND] About to call captureAllTabsInBatches...');
        const result = await captureAllTabsInBatches(message.tabIds);
        console.log('[BACKGROUND] Background capture completed:', result);
        stopKeepAlive();
      } catch (error) {
        console.error('[BACKGROUND] Background capture error:', error);
        console.error('[BACKGROUND] Error stack:', error.stack);
        stopKeepAlive();
      }
    })();

    // Return immediate acknowledgment
    const ackResponse = {
      success: true,
      started: true,
      tabCount: message.tabIds.length,
      captured: 0,
      failed: 0,
      message: 'Capture started, screenshots will appear as they complete'
    };
    console.log('[BACKGROUND] Returning immediate acknowledgment:', ackResponse);
    return Promise.resolve(ackResponse);
  } else {
    console.warn('Unknown message action:', message.action);
    return Promise.resolve({ success: false, error: 'Unknown action' });
  }
});

// Capture screenshot of a specific tab
async function captureTabScreenshot(tabId) {
  try {
    const tab = await browser.tabs.get(tabId);

    // Check if the tab URL is accessible (not a chrome:// or other restricted URL)
    if (tab.url.startsWith('chrome://') || tab.url.startsWith('about:') ||
        tab.url.startsWith('safari-')) {
      return null;
    }

    // Switch to tab and wait minimally
    const currentTab = await browser.tabs.query({ active: true, windowId: tab.windowId });
    const originalActiveTabId = currentTab[0]?.id;

    await browser.tabs.update(tabId, { active: true });
    await new Promise(resolve => setTimeout(resolve, 100)); // Reduced from 200ms

    // Capture with minimal quality for speed and storage
    const screenshot = await browser.tabs.captureVisibleTab(tab.windowId, {
      format: 'jpeg',
      quality: 10  // Minimal quality for speed
    });

    // Store immediately - no thumbnailing
    await browser.storage.local.set({
      [`screenshot_${tabId}`]: screenshot
    });

    console.log(`[CAPTURE] ✓ Tab ${tabId} done (${Math.round(screenshot.length/1024)}KB)`);

    // Switch back quickly
    if (originalActiveTabId && originalActiveTabId !== tabId) {
      await browser.tabs.update(originalActiveTabId, { active: true });
    }

    return screenshot;
  } catch (error) {
    console.error(`[CAPTURE] ERROR capturing tab ${tabId}:`, error);
    console.error(`[CAPTURE] Error details:`, error.message, error.stack);
    return null;
  }
}

// Capture all tabs in batches to avoid overwhelming the browser
// Process windows sequentially, starting with Window 1
async function captureAllTabsInBatches(tabIds) {
  console.log(`[BATCH] captureAllTabsInBatches called with ${tabIds.length} tab IDs`);
  const results = { captured: 0, failed: 0 };

  // Group tabs by window to process each window sequentially
  const tabsByWindow = {};

  console.log(`[BATCH] Grouping tabs by window...`);
  for (const tabId of tabIds) {
    try {
      const tab = await browser.tabs.get(tabId);
      if (!tabsByWindow[tab.windowId]) {
        tabsByWindow[tab.windowId] = [];
      }
      tabsByWindow[tab.windowId].push(tabId);
    } catch (error) {
      console.error(`[BATCH] Failed to get tab ${tabId}:`, error);
      results.failed++;
    }
  }

  console.log(`[BATCH] Grouped into ${Object.keys(tabsByWindow).length} windows`);

  // Sort window IDs to process them in order (Window 1 first)
  const sortedWindowEntries = Object.entries(tabsByWindow).sort((a, b) => {
    return parseInt(a[0]) - parseInt(b[0]);
  });

  console.log(`[BATCH] Processing ${sortedWindowEntries.length} windows sequentially...`);

  // Process each window sequentially (one at a time)
  for (const [windowId, windowTabIds] of sortedWindowEntries) {
    console.log(`Starting capture for Window ${windowId}: ${windowTabIds.length} tabs`);

    let windowCaptured = 0;
    let windowFailed = 0;

    // Process tabs in this window sequentially
    for (const tabId of windowTabIds) {
      try {
        const screenshot = await captureTabScreenshot(tabId);
        if (screenshot) {
          results.captured++;
          windowCaptured++;
          // Notify sessions page that this screenshot is ready
          try {
            await browser.runtime.sendMessage({
              action: 'screenshotReady',
              tabId: tabId
            });
          } catch (e) {
            // Sessions page might not be listening, that's ok
          }
        } else {
          results.failed++;
          windowFailed++;
        }
      } catch (error) {
        console.error(`Failed to capture tab ${tabId}:`, error);
        results.failed++;
        windowFailed++;
      }
    }

    console.log(`Window ${windowId} complete: ${windowCaptured} captured, ${windowFailed} failed`);
  }

  console.log(`All capture complete: ${results.captured} succeeded, ${results.failed} failed`);
  return results;
}

// Auto-capture screenshots when tabs are updated
browser.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Capture when the page has finished loading (regardless of active state)
  if (changeInfo.status === 'complete') {
    try {
      // Check if screenshot already exists
      const existing = await browser.storage.local.get(`screenshot_${tabId}`);
      if (!existing[`screenshot_${tabId}`]) {
        // Only capture if we don't have a screenshot yet
        await captureTabScreenshot(tabId);
      }
    } catch (error) {
      console.error('Error auto-capturing screenshot:', error);
    }
  }
});

// Clean up old screenshots periodically (older than 1 hour)
async function cleanupOldScreenshots() {
  try {
    const allTabs = await browser.tabs.query({});
    const activeTabIds = new Set(allTabs.map(tab => tab.id));

    const storage = await browser.storage.local.get(null);
    const keysToRemove = [];

    for (const key in storage) {
      if (key.startsWith('screenshot_')) {
        const tabId = parseInt(key.replace('screenshot_', ''));
        if (!activeTabIds.has(tabId)) {
          keysToRemove.push(key);
        }
      }
    }

    if (keysToRemove.length > 0) {
      await browser.storage.local.remove(keysToRemove);
      console.log(`Cleaned up ${keysToRemove.length} old screenshots`);
    }
  } catch (error) {
    console.error('Error cleaning up screenshots:', error);
  }
}

// Run cleanup every 30 minutes
setInterval(cleanupOldScreenshots, 30 * 60 * 1000);

// Also clean up when a tab is closed
browser.tabs.onRemoved.addListener(async (tabId) => {
  try {
    await browser.storage.local.remove(`screenshot_${tabId}`);
  } catch (error) {
    console.error('Error removing screenshot:', error);
  }
});

console.log('Safari Session Viewer background script loaded');
