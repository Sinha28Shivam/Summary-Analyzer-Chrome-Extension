// content.js - runs in the context of the web page
/**
 * Returns a string with most of the visible text on the page.
 * We strip out <script>, <Style>, and hidden elements.
 * 
 */

function extractPageText() {
    // clone the body to avoid manipulating the live DOM
    const clone = document.body.cloneNode(true);

    // Remove script/style/comments
    clone.querySelectorAll('script , style, noscript, iframe, img, video, video, canvas, svg').forEach(el => el.remove());

    // Remove hidden elements
    const hidden = clone.querySelectorAll('[style*="display: none"], [style*="visibility: hidden"], [hidden]');
    hidden.forEach(el => el.remove());

    // Get the text content
    const text = clone.innerText
        .replace(/\s+/g, ' ')
        .trim();


    // optional truncate to a safe size
    const MAX = 14000;
    return text.length > MAX ? text.slice(0, MAX) + '...' : text;
}

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
    if (msg?.type === 'GET_PAGE_TEXT') {
        const pageText = extractPageText();
        respond({ text: pageText });
    }

    return true;
});