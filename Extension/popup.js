const btn = document.getElementById('summarizeBtn');
const statusEl = document.getElementById('status');
const outputEl = document.getElementById('output');

function setStatus(msg, isError=false) {
    statusEl.textContent = msg;
    statusEl.style.color = isError ? 'red' : 'inherit';
}

btn.addEventListener('click', () => {
    setStatus('⏳ Extracting page text...');

    outputEl.textContent = ' ';
    btn.disabled = true;

    chrome.runtime.sendMessage({ type: 'START_SUMMARY' }, resp => {
        if (chrome.runtime.lastError) {
            setStatus(`${chrome.runtime.lastError.message}`, true);
            btn.disabled = false;
            return;
        }

        if(resp.error){
            setStatus(`${resp.error}`, true);
        }else {
            setStatus('Summary ready!');
            outputEl.textContent = resp.summary;
        }
        btn.disabled = false;
    });
})