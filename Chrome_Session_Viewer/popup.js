document.getElementById('showSessions').addEventListener('click', () => {
  browser.tabs.create({ url: browser.runtime.getURL('sessions.html') });
  window.close();
});
