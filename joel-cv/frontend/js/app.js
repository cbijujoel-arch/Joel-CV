const tabs = document.querySelectorAll('.tab-btn');
const panels = document.querySelectorAll('.tab-panel');

function showBackendStatus(message, isError = false) {
  const statusEl = document.getElementById('backend-status');
  if (!statusEl) return;

  statusEl.textContent = message;
  statusEl.classList.remove('hidden', 'bg-emerald-50', 'text-emerald-700', 'border-emerald-200', 'bg-red-50', 'text-red-700', 'border-red-200');

  if (isError) {
    statusEl.classList.add('bg-red-50', 'text-red-700', 'border-red-200');
  } else {
    statusEl.classList.add('bg-emerald-50', 'text-emerald-700', 'border-emerald-200');
  }

  statusEl.classList.remove('hidden');
}

function switchTab(tabName) {
  tabs.forEach(tab => {
    const isActive = tab.dataset.tab === tabName;
    tab.classList.toggle('active', isActive);
  });

  panels.forEach(panel => {
    const shouldShow = panel.id === `${tabName}-tab`;
    panel.classList.toggle('hidden', !shouldShow);
  });
}

tabs.forEach(tab => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

document.querySelectorAll('[data-tab-action]').forEach(button => {
  button.addEventListener('click', () => switchTab(button.dataset.tabAction));
});

window.addEventListener('DOMContentLoaded', async () => {
  switchTab('builder');

  const backendReady = await checkBackendHealth();
  if (!backendReady) {
    showBackendStatus('Backend is offline. Start the Flask server on http://127.0.0.1:5000 to use the analyser and PDF download.', true);
    return;
  }

  showBackendStatus('Backend connected successfully.', false);
});
