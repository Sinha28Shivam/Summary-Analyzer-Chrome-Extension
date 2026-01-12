// background.js – service worker

const BACKEND_URL = 'http://127.0.0.1:3000/summarize';
const SAFE_LIMIT = 3500; // speed-optimized

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  if (msg?.type !== 'START_SUMMARY') return;

  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    const tab = tabs[0];
    if (!tab?.id) {
      respond({ error: 'No active tab found.' });
      return;
    }

    chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TEXT' }, contentResp => {
      if (chrome.runtime.lastError) {
        respond({ error: 'This page cannot be summarized.' });
        return;
      }

      if (!contentResp?.text) {
        respond({ error: 'Unable to extract page text.' });
        return;
      }

      // ✅ SAFE usage of text (inside callback)
      const safeText = contentResp.text.slice(0, SAFE_LIMIT);

      fetch(BACKEND_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: tab.url,
          content: safeText
        })
      })
        .then(r => r.json())
        .then(data => {
          if (data.error) {
            respond({ error: data.error });
          } else {
            respond({ summary: data.summary });
          }
        })
        .catch(err => respond({ error: err.message }));
    });
  });

  // keep message channel open
  return true;
});
