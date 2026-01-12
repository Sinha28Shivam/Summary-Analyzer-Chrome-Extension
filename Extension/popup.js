// popup.js

const btn = document.getElementById('summarizeBtn');
const statusEl = document.getElementById('status');
const outputEl = document.getElementById('output');

function setStatus(msg, isError = false) {
  statusEl.textContent = msg;
  statusEl.style.color = isError ? '#dc2626' : '#374151';
}

btn.addEventListener('click', () => {
  setStatus('⏳ Analyzing page...');
  outputEl.innerHTML = '<span class="placeholder">Generating summary…</span>';
  btn.disabled = true;

  chrome.runtime.sendMessage({ type: 'START_SUMMARY' }, resp => {
    btn.disabled = false;

    if (chrome.runtime.lastError) {
      setStatus('This page cannot be summarized', true);
      return;
    }

    if (resp?.error) {
      setStatus(`${resp.error}`, true);
    } else {
      setStatus('✅ Summary ready');
      outputEl.textContent = resp.summary;
    }
  });
});
