const { Stream } = require("openai/core/streaming.js");

async function summarizeWithOllama(content, url = ''){
    const prompt = `You are a concise AI summarizer. Given the raw visible text of a webpage (HTML stripped), produce a short, neutral 3‑5 sentence summary in plain English.

    URL: ${url}
    content: ${content}`;


    const response = await fetch('http://localhost:11434/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
            model: 'llama3.2:3b',
            prompt,
            stream: false
        })
    });

    if(!response.ok){
        const err = await response.text();
        throw new Error(err);
    }

    const data = await response.json();
    return data.response.trim();
}

module.exports =  { summarizeWithOllama }