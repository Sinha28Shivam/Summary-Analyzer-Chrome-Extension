// background.js – service worker
const BACKEND_URL = 'http://127.0.0.1:3000/summarize'; // <- change later

/**
 * Called from popup when the user clicks “Summarize”.
 */
chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  if (msg?.type !== 'START_SUMMARY') return;

  // 1️⃣ Get the active tab
  chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
    const tab = tabs[0];
    if (!tab?.id) {
      respond({ error: 'No active tab found.' });
      return;
    }

    // 2️⃣ Ask the content script for page text
    chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_TEXT' }, contentResp => {
      if (chrome.runtime.lastError) {
        respond({ error: chrome.runtime.lastError.message });
        return;
      }

      const { text } = contentResp;
      if (!text) {
        respond({ error: 'Unable to extract page text.' });
        return;
      }

      // 3️⃣ Call the remote summarizer
      fetch(BACKEND_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: tab.url, content: text })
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

  // Async response, keep the message channel open
  return true;
});
