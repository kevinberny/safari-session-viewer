// First thing - verify this script loads
console.log('=== popup.js LOADED ===', new Date().toLocaleTimeString());

document.getElementById('showSessions').addEventListener('click', () => {
  browser.windows.create({
    url: browser.runtime.getURL('sessions.html'),
    type: 'popup',
    width: 1200,
    height: 800
  });
  window.close();
});

document.getElementById('restoreSession').addEventListener('click', () => {
  // Trigger file input
  document.getElementById('sessionFileInput').click();
});

document.getElementById('sessionFileInput').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const text = await file.text();
    const sessionData = JSON.parse(text);

    if (!sessionData.windows || !Array.isArray(sessionData.windows)) {
      alert('Invalid session file format');
      return;
    }

    const confirmed = confirm(`Restore ${sessionData.windows.length} window(s) from ${new Date(sessionData.savedAt).toLocaleString()}?`);
    if (!confirmed) return;

    // Restore each window
    for (const windowData of sessionData.windows) {
      const urls = windowData.tabs.map(tab => tab.url);

      await browser.windows.create({
        url: urls,
        incognito: windowData.incognito || false
      });
    }

    alert(`Session restored: ${sessionData.windows.length} windows opened`);
    window.close();
  } catch (error) {
    console.error('Error restoring session:', error);
    alert('Error restoring session: ' + error.message);
  }
});

// Test on load
console.log('=== popup.js loaded ===');
console.log('Looking for closeAllWindows button...');
const closeBtn = document.getElementById('closeAllWindows');
console.log('Close button found:', closeBtn);

document.getElementById('closeAllWindows').addEventListener('click', async () => {
  alert('Button clicked!'); // Immediate feedback
  console.log('Close All Windows clicked');

  try {
    // Get all windows with tabs
    console.log('Getting all windows...');
    const windows = await browser.windows.getAll({ populate: true });
    console.log('Got windows:', windows.length);

    // Filter out the extension popup window (current window)
    const currentWindow = await browser.windows.getCurrent();
    console.log('Current window ID:', currentWindow.id);

    const windowsToClose = windows.filter(win => win.id !== currentWindow.id);
    console.log('Windows to close:', windowsToClose.length);

    if (windowsToClose.length === 0) {
      alert('No windows to close');
      return;
    }

    // Confirm before closing
    const confirmed = confirm(`Close ${windowsToClose.length} window(s)?\n\nSession will be saved to Downloads before closing.`);
    console.log('User confirmed:', confirmed);

    if (!confirmed) {
      return;
    }

    // Save session data
    const sessionData = {
      savedAt: new Date().toISOString(),
      windows: windowsToClose.map(win => ({
        id: win.id,
        incognito: win.incognito,
        tabs: win.tabs.map(tab => ({
          url: tab.url,
          title: tab.title,
          active: tab.active,
          pinned: tab.pinned
        }))
      }))
    };

    console.log('Sending saveSession message to background...');

    // Ask background script to save the file
    const response = await browser.runtime.sendMessage({
      action: 'saveSession',
      sessionData: sessionData
    });

    console.log('Background response:', response);

    if (!response || !response.success) {
      alert('Failed to save session: ' + (response?.error || 'Unknown error'));
      return;
    }

    alert('Session saved to Downloads: ' + response.filename);

    // Wait a moment
    await new Promise(resolve => setTimeout(resolve, 500));

    // Close all windows except the current popup
    console.log('Starting to close windows...');
    for (const win of windowsToClose) {
      try {
        console.log('Closing window:', win.id);
        await browser.windows.remove(win.id);
      } catch (error) {
        console.error('Error closing window:', win.id, error);
      }
    }

    console.log('All windows closed, closing popup');
    // Close the popup itself
    window.close();
  } catch (error) {
    console.error('Error in closeAllWindows:', error);
    console.error('Error stack:', error.stack);
    alert('Error: ' + error.message);
  }
});
