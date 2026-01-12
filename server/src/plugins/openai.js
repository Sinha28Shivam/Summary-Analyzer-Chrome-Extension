const  openAI  = require("openai");
const { Messages } = require("openai/resources/chat/completions.js");

function createOpenAIApi() {
    if(!process.env.OPENAI_API_KEY){
        throw new Error("OPENAI_API_KEY is not defined in environment variables");
    }
    return new openAI({
        apiKey: process.env.OPENAI_API_KEY,
    });
}

/**
 * Summarize a chunk of text
 * @param {string} content raw page content
 * @param {string} url optional - for context in the prompt
 * @returns {Promise<string>} summarized text
 */

async function summarizeWithOpenAI(content, url = ''){
    const openai = createOpenAIApi();
    const systemPrompt = `You are a concise AI summarizer. Given the raw visible text of a webpage (HTML stripped), produce a short, neutral 3‑5 sentence summary in plain English. 
If the content is less than 200 words, just restate the key points. 
Do NOT make up information.`;

    const userPrompt = `
    URL: ${url}
    content: """${content}""";
    `;

    const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        temperature: 0.2,
        max_tokens: 500,
        messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt }
        ],
    });

    const summary = completion.choices[0].message.content.trim();
    return summary;

}

module.exports = {
    summarizeWithOpenAI,
};
