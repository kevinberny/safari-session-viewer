// Main function to load and display all windows and tabs
async function loadSessions() {
  const container = document.getElementById('container');
  container.innerHTML = '<div class="loading">Loading windows and tabs...</div>';

  try {
    // Get all windows with their tabs
    const windows = await chrome.windows.getAll({ populate: true });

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

    // Create a section for each window
    for (let i = 0; i < windows.length; i++) {
      const window = windows[i];
      const windowSection = createWindowSection(window, i + 1);
      container.appendChild(windowSection);
    }

    // After displaying all tabs, capture missing screenshots in batch
    await captureMissingScreenshots(windows);
  } catch (error) {
    console.error('Error loading sessions:', error);
    container.innerHTML = `
      <div class="empty-state">
        <h2>Error Loading Sessions</h2>
        <p>${error.message}</p>
      </div>
    `;
  }
}

// Capture screenshots for all tabs that don't have them
async function captureMissingScreenshots(windows) {
  try {
    // Collect all tab IDs
    const allTabIds = [];
    windows.forEach(window => {
      window.tabs.forEach(tab => {
        // Skip restricted URLs
        if (!tab.url.startsWith('chrome://') &&
            !tab.url.startsWith('about:') &&
            !tab.url.startsWith('chrome-extension://')) {
          allTabIds.push(tab.id);
        }
      });
    });

    if (allTabIds.length === 0) return;

    // Check which tabs already have screenshots
    const storageKeys = allTabIds.map(id => `screenshot_${id}`);
    const existingScreenshots = await chrome.storage.local.get(storageKeys);

    const missingTabIds = allTabIds.filter(id => !existingScreenshots[`screenshot_${id}`]);

    if (missingTabIds.length === 0) {
      console.log('All tabs already have screenshots');
      return;
    }

    console.log(`Capturing screenshots for ${missingTabIds.length} tabs...`);

    // Request batch capture from background
    const response = await chrome.runtime.sendMessage({
      action: 'captureAllTabs',
      tabIds: missingTabIds
    });

    if (response.success) {
      console.log(`Successfully captured ${response.captured} screenshots (${response.failed} failed)`);

      // Reload the page to show the new screenshots
      // Wait a bit for storage to sync
      setTimeout(() => {
        loadSessions();
      }, 500);
    }
  } catch (error) {
    console.error('Error capturing missing screenshots:', error);
  }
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
      await chrome.tabs.update(tab.id, { active: true });
      await chrome.windows.update(tab.windowId, { focused: true });
      window.close();
    } catch (error) {
      console.error('Error switching to tab:', error);
    }
  });

  // Image container
  const imageContainer = document.createElement('div');
  imageContainer.className = 'tab-image-container';

  // Try to get screenshot from storage (don't request capture here)
  getTabScreenshot(tab.id).then(screenshot => {
    if (screenshot) {
      const img = document.createElement('img');
      img.className = 'tab-image';
      img.src = screenshot;
      img.alt = tab.title || 'Tab preview';
      imageContainer.innerHTML = '';
      imageContainer.appendChild(img);
    } else {
      // Fallback to favicon or show "capturing..." message
      if (tab.favIconUrl && !tab.favIconUrl.startsWith('chrome://')) {
        const img = document.createElement('img');
        img.className = 'tab-image placeholder';
        img.src = tab.favIconUrl;
        img.alt = 'Favicon';
        imageContainer.innerHTML = '';
        imageContainer.appendChild(img);
      } else {
        imageContainer.innerHTML = '<div class="no-preview">Capturing...</div>';
      }
    }
  }).catch(error => {
    console.error('Error loading screenshot:', error);
    imageContainer.innerHTML = '<div class="no-preview">No preview available</div>';
  });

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

// Get screenshot from storage (don't capture here, batch capture handles it)
async function getTabScreenshot(tabId) {
  try {
    const result = await chrome.storage.local.get(`screenshot_${tabId}`);
    return result[`screenshot_${tabId}`] || null;
  } catch (error) {
    console.error('Error getting screenshot:', error);
    return null;
  }
}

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
    const window = await chrome.windows.get(windowId, { populate: true });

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
      const existingScreenshots = await chrome.storage.local.get(storageKeys);
      const missingTabIds = tabIds.filter(id => !existingScreenshots[`screenshot_${id}`]);

      if (missingTabIds.length > 0) {
        console.log(`Capturing ${missingTabIds.length} missing screenshots for window ${windowId}...`);

        const response = await chrome.runtime.sendMessage({
          action: 'captureAllTabs',
          tabIds: missingTabIds
        });

        if (response.success) {
          console.log(`Captured ${response.captured} screenshots (${response.failed} failed)`);

          // Refresh this window again after a short delay to show new screenshots
          setTimeout(() => refreshWindow(windowId), 500);
        }
      }
    }
  } catch (error) {
    console.error('Error refreshing window:', error);
  }
}

// Global refresh button handler
document.getElementById('refreshBtn').addEventListener('click', () => {
  loadSessions();
});

// Load sessions when page loads
loadSessions();
