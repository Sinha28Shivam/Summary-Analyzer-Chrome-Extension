// src/routes/summarize.js
const { summarizeWithOllama } = require('../plugins/ollama');
const { summarizeWithOpenAI } = require('../plugins/openai');

async function summarizeRoute(fastify, options) {
  fastify.post(
    '/',
    {
      schema: {
        description: 'Summarize a block of page text',
        tags: ['summary'],
        body: {
          type: 'object',
          required: ['content'],
          properties: {
            url: { type: 'string', format: 'uri', description: 'page URL (optional)' },
            content: { type: 'string', description: 'visible text of the page' },
          },
        },
        response: {
          200: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
            },
          },
          400: {
            type: 'object',
            properties: { error: { type: 'string' } },
          },
        },
      },
    },
    async (request, reply) => {
      const { content, url } = request.body;

      // Guardrail: ensure we aren't bombarding the model with massive blobs
      const MAX_INPUT = 15000; // characters ~= 2‑3 k tokens
      if (content.length > MAX_INPUT) {
        return reply.status(400).send({ error: `Content too long (${content.length} chars). Max ${MAX_INPUT}.` });
      }

      try {
        const summary = await summarizeWithOllama(content, url);
        return { summary };
      } catch (err) {
        request.log.error(err);
        const msg = err?.response?.data?.error?.message || err.message || 'LLM request failed';
        return reply.status(500).send({ error: msg });
      }
    }
  );
}

module.exports = summarizeRoute;
