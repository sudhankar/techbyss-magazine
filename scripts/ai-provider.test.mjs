import test from 'node:test';
import assert from 'node:assert/strict';
import { callAI, getAIProviderInfo, DEFAULT_CLOUDFLARE_MODEL } from './ai-provider.mjs';

const fakeResponse = (payload, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  text: async () => JSON.stringify(payload),
});

test('default provider is Cloudflare Workers AI with Gemma 4', () => {
  const info = getAIProviderInfo({ CF_ACCOUNT_ID: 'account', CF_API_TOKEN: 'token' });
  assert.equal(info.provider, 'cloudflare-workers-ai');
  assert.equal(info.model, DEFAULT_CLOUDFLARE_MODEL);
});

test('Cloudflare adapter sends the model to the Workers AI endpoint', async () => {
  let observed;
  const result = await callAI({
    system: 'system prompt', user: 'user prompt', maxTokens: 123,
    env: { CF_ACCOUNT_ID: 'acct', CF_API_TOKEN: 'secret' },
    fetchImpl: async (url, options) => {
      observed = { url, options, body: JSON.parse(options.body) };
      return fakeResponse({ success: true, result: { response: '{"ok":true}' } });
    },
  });
  assert.match(observed.url, /\/ai\/run\/@cf\/google\/gemma-4-26b-a4b-it$/);
  assert.equal(observed.options.headers.authorization, 'Bearer secret');
  assert.equal(observed.body.max_completion_tokens, 123);
  assert.equal(result.text, '{"ok":true}');
});

test('OpenAI-compatible adapter can be selected explicitly', async () => {
  let observed;
  const result = await callAI({
    system: 'system prompt', user: 'user prompt', maxTokens: 100,
    env: {
      AI_PROVIDER: 'openai-compatible',
      AI_BASE_URL: 'https://free.example.test/v1/',
      AI_MODEL: 'sample-free-model',
      AI_API_KEY: 'manual-key',
    },
    fetchImpl: async (url, options) => {
      observed = { url, options, body: JSON.parse(options.body) };
      return fakeResponse({ choices: [{ message: { content: '{"pass":true}' } }] });
    },
  });
  assert.equal(observed.url, 'https://free.example.test/v1/chat/completions');
  assert.equal(observed.body.model, 'sample-free-model');
  assert.equal(observed.options.headers.authorization, 'Bearer manual-key');
  assert.equal(result.provider, 'openai-compatible');
});

test('disabled provider makes no network request', async () => {
  let called = false;
  assert.equal(getAIProviderInfo({ AI_PROVIDER: 'disabled' }).enabled, false);
  await assert.rejects(() => callAI({
    system: 'x', user: 'y', maxTokens: 1,
    env: { AI_PROVIDER: 'disabled' },
    fetchImpl: async () => { called = true; return fakeResponse({}); },
  }), /AI_PROVIDER=disabled/);
  assert.equal(called, false);
});

test('unsecured non-local OpenAI-compatible URLs are rejected', () => {
  assert.throws(() => getAIProviderInfo({
    AI_PROVIDER: 'openai-compatible',
    AI_BASE_URL: 'http://example.com/v1',
    AI_MODEL: 'model',
    AI_API_KEY: 'key',
  }), /HTTPS/);
});
