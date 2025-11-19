// In-memory screenshot cache (only exists while viewer is open)
const screenshotCache = new Map();

// Capture a single tab screenshot and cache in memory
async function captureTabToMemory(tabId, windowId) {
  // Return cached if available
  if (screenshotCache.has(tabId)) {
    return screenshotCache.get(tabId);
  }

  try {
    // Make tab active
    await browser.tabs.update(tabId, { active: true });
    await new Promise(r => setTimeout(r, 100));

    // Capture with low quality
    const screenshot = await browser.tabs.captureVisibleTab(windowId, {
      format: 'jpeg',
      quality: 10
    });

    // Cache in memory
    screenshotCache.set(tabId, screenshot);
    return screenshot;
  } catch (error) {
    console.error(`Failed to capture tab ${tabId}:`, error);
    return null;
  }
}

// Main function to load and display all windows and tabs
async function loadSessions() {
  console.log('[LOAD] Starting loadSessions...');
  const container = document.getElementById('container');

  if (!container) {
    console.error('[LOAD] Container element not found!');
    return;
  }

  // Update subtitle with current timestamp in local timezone
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  const seconds = String(now.getSeconds()).padStart(2, '0');
  const timestamp = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  document.getElementById('subtitle').textContent = `All open windows and tabs as of ${timestamp}`;

  container.innerHTML = '<div class="loading">Loading windows and tabs...</div>';
  console.log('[LOAD] Set loading message');

  try {
    // Get all windows with their tabs
    console.log('[LOAD] Getting all windows...');
    const windows = await browser.windows.getAll({ populate: true });
    console.log('[LOAD] Got', windows.length, 'windows');

    if (windows.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <h2>No Windows Found</h2>
          <p>There are no open windows to display.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = '';
    console.log('[LOAD] Cleared container, creating window sections...');

    // Filter out the Session Viewer window itself and create sections
    let windowNumber = 1;
    for (let i = 0; i < windows.length; i++) {
      const window = windows[i];

      // Skip if this window contains the Session Viewer extension page
      const isSessionViewerWindow = window.tabs.some(tab =>
        tab.url.startsWith('safari-web-extension://') && tab.url.includes('/sessions.html')
      );

      if (isSessionViewerWindow) {
        console.log(`[LOAD] Skipping Session Viewer window (original window ${i+1})`);
        continue;
      }

      console.log(`[LOAD] Creating section for window ${windowNumber} with ${window.tabs.length} tabs`);
      const windowSection = createWindowSection(window, windowNumber);
      container.appendChild(windowSection);
      windowNumber++;
    }

    console.log('[LOAD] All sections added to DOM');

    // Auto-capture screenshots in background (in-memory only)
    console.log('[LOAD] Starting auto-capture to memory...');
    captureAllToMemory(windows);
  } catch (error) {
    console.error('[LOAD] Error loading sessions:', error);
    console.error('[LOAD] Error stack:', error.stack);
    container.innerHTML = `
      <div class="empty-state">
        <h2>Error Loading Sessions</h2>
        <p>${error.message}</p>
      </div>
    `;
  }
}

// Capture all tabs to in-memory cache (no persistent storage)
async function captureAllToMemory(windows) {
  console.log('[CAPTURE] Starting in-memory capture for all windows...');

  // Process windows sequentially, excluding Session Viewer window
  for (let i = 0; i < windows.length; i++) {
    const window = windows[i];

    // Skip Session Viewer window
    const isSessionViewerWindow = window.tabs.some(tab =>
      tab.url.startsWith('safari-web-extension://') && tab.url.includes('/sessions.html')
    );
    if (isSessionViewerWindow) {
      console.log(`[CAPTURE] Skipping Session Viewer window`);
      continue;
    }

    console.log(`[CAPTURE] Processing window ${i+1}/${windows.length} (${window.tabs.length} tabs)`);

    for (const tab of window.tabs) {
      // Skip restricted URLs
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('about:') || tab.url.startsWith('safari-')) {
        continue;
      }

      try {
        const screenshot = await captureTabToMemory(tab.id, window.id);
        if (screenshot) {
          // Update UI immediately
          const card = document.querySelector(`.tab-card[data-tab-id="${tab.id}"] .tab-image-container`);
          if (card) {
            card.innerHTML = `<img class="tab-image" src="${screenshot}" alt="Tab preview">`;
          }
        }
      } catch (error) {
        console.error(`[CAPTURE] Failed tab ${tab.id}:`, error);
      }
    }
  }

  console.log(`[CAPTURE] ✓ Complete! ${screenshotCache.size} screenshots in memory`);
}

// Create a section for a window with all its tabs
function createWindowSection(window, windowNumber) {
  const section = document.createElement('div');
  section.className = 'window-section';
  section.dataset.windowId = window.id;

  const header = document.createElement('div');
  header.className = 'window-header';

  // Left side: title and info
  const headerLeft = document.createElement('div');
  headerLeft.className = 'window-header-left';

  const title = document.createElement('div');
  title.className = 'window-title';
  title.textContent = `Window ${windowNumber}`;

  const info = document.createElement('div');
  info.className = 'window-info';
  info.textContent = `${window.tabs.length} tab${window.tabs.length !== 1 ? 's' : ''} • ${window.incognito ? 'Private' : 'Normal'}`;

  headerLeft.appendChild(title);
  headerLeft.appendChild(info);

  // Right side: refresh button
  const refreshBtn = document.createElement('button');
  refreshBtn.className = 'window-refresh-btn';
  refreshBtn.innerHTML = '↻ Refresh Window';
  refreshBtn.title = 'Refresh this window';
  refreshBtn.addEventListener('click', () => refreshWindow(window.id));

  header.appendChild(headerLeft);
  header.appendChild(refreshBtn);

  const tabsGrid = document.createElement('div');
  tabsGrid.className = 'tabs-grid';

  // Create a card for each tab
  window.tabs.forEach(tab => {
    const tabCard = createTabCard(tab);
    tabsGrid.appendChild(tabCard);
  });

  section.appendChild(header);
  section.appendChild(tabsGrid);

  return section;
}

// Create a card for a single tab
function createTabCard(tab) {
  const card = document.createElement('div');
  card.className = 'tab-card';
  card.dataset.tabId = tab.id; // Store tab ID for later updates

  // Add hover effect for zoom
  let hoverTimeout;
  card.addEventListener('mouseenter', () => {
    hoverTimeout = setTimeout(() => {
      // Remove zoom from all other cards
      document.querySelectorAll('.tab-card.zoom').forEach(c => c.classList.remove('zoom'));
      card.classList.add('zoom');
    }, 1000);
  });

  card.addEventListener('mouseleave', () => {
    clearTimeout(hoverTimeout);
    card.classList.remove('zoom');
  });

  // Click handler to switch to the tab
  card.addEventListener('click', async () => {
    try {
      await browser.tabs.update(tab.id, { active: true });
      await browser.windows.update(tab.windowId, { focused: true });
      window.close();
    } catch (error) {
      console.error('Error switching to tab:', error);
    }
  });

  // Image container
  const imageContainer = document.createElement('div');
  imageContainer.className = 'tab-image-container';

  // Check in-memory cache first
  const cachedScreenshot = screenshotCache.get(tab.id);
  if (cachedScreenshot) {
    const img = document.createElement('img');
    img.className = 'tab-image';
    img.src = cachedScreenshot;
    img.alt = tab.title || 'Tab preview';
    imageContainer.appendChild(img);
  } else {
    // Show "Capturing..." placeholder
    imageContainer.innerHTML = '<div class="no-preview">Capturing...</div>';
  }

  // Tab info
  const body = document.createElement('div');
  body.className = 'tab-body';

  const title = document.createElement('div');
  title.className = 'tab-title';
  title.textContent = tab.title || 'Untitled';
  title.title = tab.title || 'Untitled';

  const url = document.createElement('div');
  url.className = 'tab-url';
  url.textContent = tab.url || '';
  url.title = tab.url || '';

  body.appendChild(title);
  body.appendChild(url);

  card.appendChild(imageContainer);
  card.appendChild(body);

  return card;
}

// Removed old storage-based screenshot functions

// Refresh a specific window
async function refreshWindow(windowId) {
  try {
    // Find the section element for this window
    const section = document.querySelector(`.window-section[data-window-id="${windowId}"]`);
    if (!section) {
      console.error('Window section not found:', windowId);
      return;
    }

    // Get updated window data
    const window = await browser.windows.get(windowId, { populate: true });

    // Find the tabs grid
    const tabsGrid = section.querySelector('.tabs-grid');
    if (!tabsGrid) {
      console.error('Tabs grid not found for window:', windowId);
      return;
    }

    // Update window info
    const windowInfo = section.querySelector('.window-info');
    if (windowInfo) {
      windowInfo.textContent = `${window.tabs.length} tab${window.tabs.length !== 1 ? 's' : ''} • ${window.incognito ? 'Private' : 'Normal'}`;
    }

    // Clear existing tabs
    tabsGrid.innerHTML = '';

    // Recreate tab cards
    window.tabs.forEach(tab => {
      const tabCard = createTabCard(tab);
      tabsGrid.appendChild(tabCard);
    });

    // Capture missing screenshots for this window's tabs
    const tabIds = window.tabs
      .filter(tab =>
        !tab.url.startsWith('browser://') &&
        !tab.url.startsWith('about:') &&
        !tab.url.startsWith('browser-extension://') &&
        !tab.url.startsWith('chrome://') &&
        !tab.url.startsWith('safari-web-extension://')
      )
      .map(tab => tab.id);

    if (tabIds.length > 0) {
      // Check which tabs need screenshots
      const storageKeys = tabIds.map(id => `screenshot_${id}`);
      const existingScreenshots = await browser.storage.local.get(storageKeys);
      const missingTabIds = tabIds.filter(id => !existingScreenshots[`screenshot_${id}`]);

      if (missingTabIds.length > 0) {
        console.log(`Requesting capture for ${missingTabIds.length} missing screenshots in window ${windowId}...`);

        // Request capture but don't wait - storage listener will update cards
        browser.runtime.sendMessage({
          action: 'captureAllTabs',
          tabIds: missingTabIds
        }).then(response => {
          if (response.success) {
            console.log(`Capture complete: ${response.captured} succeeded, ${response.failed} failed`);
          }
        }).catch(error => {
          console.error('Error in capture request:', error);
        });
      }
    }
  } catch (error) {
    console.error('Error refreshing window:', error);
  }
}

// Check storage quota button
document.getElementById('checkQuotaBtn').addEventListener('click', async () => {
  try {
    const storage = await browser.storage.local.get(null);
    let totalSize = 0;
    let count = 0;

    for (const key in storage) {
      if (key.startsWith('screenshot_')) {
        totalSize += storage[key].length;
        count++;
      }
    }

    const sizeKB = Math.round(totalSize / 1024);
    const sizeMB = (totalSize / (1024 * 1024)).toFixed(2);

    console.log('Storage info:', { count, totalSize, sizeKB, sizeMB });
    alert(`Storage Usage:\n\n${count} screenshots stored\nTotal size: ${sizeKB}KB (${sizeMB}MB)\n\nSafari limit: ~5-10MB\nAverage per screenshot: ${count > 0 ? Math.round(sizeKB/count) : 0}KB`);
  } catch (error) {
    console.error('Error checking quota:', error);
    alert('Error: ' + error.message);
  }
});

// Clear storage button
document.getElementById('clearStorageBtn').addEventListener('click', async () => {
  if (!confirm('This will delete ALL stored screenshots. Continue?')) return;

  try {
    console.log('Clearing all storage...');
    await browser.storage.local.clear();
    console.log('✓ Storage cleared');
    alert('Storage cleared! Now you can capture new screenshots.');
    loadSessions();
  } catch (error) {
    console.error('Error clearing storage:', error);
    alert('Failed to clear storage: ' + error.message);
  }
});

// Capture Window 2 only - simple and fast
document.getElementById('captureWindow2Btn').addEventListener('click', async () => {
  console.log('=== CAPTURE WINDOW 2 ===');

  try {
    const windows = await browser.windows.getAll({ populate: true });
    if (windows.length < 2) {
      alert('Need at least 2 windows!');
      return;
    }

    const window2 = windows[1];
    console.log(`Capturing Window 2: ${window2.tabs.length} tabs`);

    let captured = 0;
    let failed = 0;

    // Capture each tab in Window 2
    for (const tab of window2.tabs) {
      // Skip restricted URLs
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('safari-') || tab.url.startsWith('about:')) {
        console.log(`Skipping restricted: ${tab.url}`);
        failed++;
        continue;
      }

      try {
        // Make tab active
        await browser.tabs.update(tab.id, { active: true });
        await new Promise(r => setTimeout(r, 300));

        // Capture
        const screenshot = await browser.tabs.captureVisibleTab(window2.id, { format: 'jpeg', quality: 20 });

        // Create thumbnail
        const thumbnail = await createThumbnail(screenshot, 200, 150);

        // Store
        await browser.storage.local.set({ [`screenshot_${tab.id}`]: thumbnail });

        captured++;
        console.log(`✓ Captured tab ${captured}/${window2.tabs.length}: ${tab.title}`);

        // Update UI immediately
        const card = document.querySelector(`.tab-card[data-tab-id="${tab.id}"] .tab-image-container`);
        if (card) {
          card.innerHTML = `<img class="tab-image" src="${thumbnail}" alt="Tab preview">`;
        }

      } catch (error) {
        console.error(`Failed to capture tab: ${tab.title}`, error);
        failed++;
      }
    }

    alert(`Window 2 complete: ${captured} captured, ${failed} failed`);

  } catch (error) {
    console.error('Error:', error);
    alert('Failed: ' + error.message);
  }
});

// OLD TEST: Capture Window 2, Tab 1 and display it
document.getElementById('oldTestBtn')?.addEventListener('click', async () => {
  console.log('=== TEST WINDOW 2: Starting ===');

  try {
    // Get all windows
    const windows = await browser.windows.getAll({ populate: true });
    console.log('TEST W2: Found', windows.length, 'windows');

    if (!windows || windows.length < 2) {
      alert('Need at least 2 windows! Found: ' + windows.length);
      return;
    }

    // Get second window (index 1), first tab
    const targetWindow = windows[1];
    const firstTab = targetWindow.tabs[0];

    console.log('TEST W2: Window ID:', targetWindow.id);
    console.log('TEST W2: Tab ID:', firstTab.id, 'Title:', firstTab.title);
    console.log('TEST W2: Tab URL:', firstTab.url);

    // Check if restricted
    if (firstTab.url.startsWith('chrome://') ||
        firstTab.url.startsWith('safari-') ||
        firstTab.url.startsWith('about:')) {
      alert('First tab is a restricted URL, cannot capture');
      return;
    }

    // Make it active
    console.log('TEST W2: Making tab active...');
    await browser.tabs.update(firstTab.id, { active: true });
    await browser.windows.update(targetWindow.id, { focused: true });

    // Wait for it to be active
    await new Promise(resolve => setTimeout(resolve, 500));

    // Capture it
    console.log('TEST W2: Capturing...');
    const screenshot = await browser.tabs.captureVisibleTab(targetWindow.id, { format: 'jpeg', quality: 50 });
    console.log('TEST W2: ✓ Captured! Size:', screenshot.length);

    // Compress by creating a smaller thumbnail (much smaller for storage)
    console.log('TEST W2: Creating thumbnail...');
    const thumbnail = await createThumbnail(screenshot, 200, 150);
    console.log('TEST W2: ✓ Thumbnail created! Size:', thumbnail.length, '(reduced from', screenshot.length, ')');

    // Store it with the correct key
    const storageKey = `screenshot_${firstTab.id}`;
    console.log('TEST W2: Storing with key:', storageKey);
    await browser.storage.local.set({
      [storageKey]: thumbnail
    });
    console.log('TEST W2: ✓ Stored!');

    // Now reload the page to see it
    console.log('TEST W2: Reloading to show screenshot...');
    setTimeout(() => {
      loadSessions();
    }, 500);

    alert('✓ Window 2 Tab 1 captured! Page will reload to show it.');

  } catch (error) {
    console.error('TEST W2: ERROR:', error);
    alert('Test failed: ' + error.message);
  }
});

// Removed old test button listeners

// Global refresh button handler
document.getElementById('refreshBtn').addEventListener('click', () => {
  loadSessions();
});

// No longer listening for storage changes - using in-memory cache

// Test if background script is responding
async function testBackgroundConnection() {
  console.log('Testing background script connection...');
  try {
    const response = await browser.runtime.sendMessage({ action: 'ping' });
    console.log('Background ping response:', response);
    return true;
  } catch (error) {
    console.error('Background script not responding:', error);
    return false;
  }
}

// Load sessions when page loads
console.log('=== Sessions.js loaded, initializing ===');
console.log('Using in-memory screenshot cache (no persistent storage)');

testBackgroundConnection().then(() => {
  console.log('Background connection test complete');
  console.log('Loading sessions...');
  loadSessions();
}).catch(error => {
  console.error('Failed to initialize:', error);
  document.getElementById('container').innerHTML = '<div class="empty-state"><h2>Error</h2><p>' + error.message + '</p></div>';
});
