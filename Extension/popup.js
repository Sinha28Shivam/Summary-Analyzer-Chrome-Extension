// popup.js

const btn = document.getElementById('summarizeBtn');
const statusEl = document.getElementById('status');
const outputEl = document.getElementById('output');

const speakBtn = document.getElementById('speakBtn');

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




speakBtn.addEventListener('click', () => {
    const text = outputEl.textContent.trim();
    speakText(text);
});



function speakText(text){
  if(!text){
    setStatus('No text to speak', true);
    return;
  }
  speechSynthesis.cancel();
  function startSpeaking(){
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    utterance.rate = 1;
    utterance.pitch = 1;
    speechSynthesis.speak(utterance);
  }
  if(speechSynthesis.getVoices().length === 0){
    speechSynthesis.onvoiceschanged = startSpeaking;
  }else{
    startSpeaking()
  }

}
