// Background script for handling screenshot capture and storage

// Listen for messages from the sessions page
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'captureTab') {
    captureTabScreenshot(message.tabId).then(screenshot => {
      sendResponse({ screenshot });
    }).catch(error => {
      console.error('Error capturing tab:', error);
      sendResponse({ screenshot: null });
    });
    return true; // Required for async response
  } else if (message.action === 'captureAllTabs') {
    captureAllTabsInBatches(message.tabIds).then(result => {
      sendResponse({ success: true, captured: result.captured, failed: result.failed });
    }).catch(error => {
      console.error('Error capturing all tabs:', error);
      sendResponse({ success: false, error: error.message });
    });
    return true; // Required for async response
  }
});

// Capture screenshot of a specific tab
async function captureTabScreenshot(tabId) {
  try {
    // Get the tab details
    const tab = await chrome.tabs.get(tabId);

    // Check if the tab URL is accessible (not a chrome:// or other restricted URL)
    if (tab.url.startsWith('chrome://') ||
        tab.url.startsWith('about:') ||
        tab.url.startsWith('chrome-extension://') ||
        tab.url.startsWith('safari-web-extension://')) {
      console.log('Cannot capture restricted URL:', tab.url);
      return null;
    }

    // Make the tab active temporarily to capture it
    const currentTab = await chrome.tabs.query({ active: true, windowId: tab.windowId });
    const originalActiveTabId = currentTab[0]?.id;

    // Switch to the tab we want to capture
    await chrome.tabs.update(tabId, { active: true });

    // Wait a bit for the tab to render
    await new Promise(resolve => setTimeout(resolve, 100));

    // Capture the visible tab
    const screenshot = await chrome.tabs.captureVisibleTab(tab.windowId, {
      format: 'png'
    });

    // Store the screenshot
    await chrome.storage.local.set({
      [`screenshot_${tabId}`]: screenshot
    });

    // Switch back to the original tab
    if (originalActiveTabId && originalActiveTabId !== tabId) {
      await chrome.tabs.update(originalActiveTabId, { active: true });
    }

    return screenshot;
  } catch (error) {
    console.error('Error in captureTabScreenshot:', error);
    return null;
  }
}

// Capture all tabs in batches to avoid overwhelming the browser
async function captureAllTabsInBatches(tabIds) {
  const results = { captured: 0, failed: 0 };
  const batchSize = 3; // Capture 3 tabs at a time
  const delayBetweenBatches = 200; // ms

  for (let i = 0; i < tabIds.length; i += batchSize) {
    const batch = tabIds.slice(i, i + batchSize);

    await Promise.all(
      batch.map(async (tabId) => {
        try {
          const screenshot = await captureTabScreenshot(tabId);
          if (screenshot) {
            results.captured++;
          } else {
            results.failed++;
          }
        } catch (error) {
          console.error(`Failed to capture tab ${tabId}:`, error);
          results.failed++;
        }
      })
    );

    // Wait between batches to avoid browser throttling
    if (i + batchSize < tabIds.length) {
      await new Promise(resolve => setTimeout(resolve, delayBetweenBatches));
    }
  }

  return results;
}

// Auto-capture screenshots when tabs are updated
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  // Capture when the page has finished loading (regardless of active state)
  if (changeInfo.status === 'complete') {
    try {
      // Check if screenshot already exists
      const existing = await chrome.storage.local.get(`screenshot_${tabId}`);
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
    const allTabs = await chrome.tabs.query({});
    const activeTabIds = new Set(allTabs.map(tab => tab.id));

    const storage = await chrome.storage.local.get(null);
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
      await chrome.storage.local.remove(keysToRemove);
      console.log(`Cleaned up ${keysToRemove.length} old screenshots`);
    }
  } catch (error) {
    console.error('Error cleaning up screenshots:', error);
  }
}

// Run cleanup every 30 minutes
setInterval(cleanupOldScreenshots, 30 * 60 * 1000);

// Also clean up when a tab is closed
chrome.tabs.onRemoved.addListener(async (tabId) => {
  try {
    await chrome.storage.local.remove(`screenshot_${tabId}`);
  } catch (error) {
    console.error('Error removing screenshot:', error);
  }
});

console.log('Safari Session Viewer background script loaded');
