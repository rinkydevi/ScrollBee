document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('autoScrollToggle');
  const statusText = document.getElementById('statusText');

  // Load saved state
  chrome.storage.local.get(['enabled'], (result) => {
    const isEnabled = result.enabled !== false; // Default to true if not set
    toggle.checked = isEnabled;
    updateStatusText(isEnabled);
  });

  // Listen for changes
  toggle.addEventListener('change', () => {
    const isEnabled = toggle.checked;
    chrome.storage.local.set({ enabled: isEnabled });
    updateStatusText(isEnabled);
  });

  function updateStatusText(enabled) {
    statusText.textContent = enabled ? 'Auto-Scroll: ON' : 'Auto-Scroll: OFF';
  }
});
