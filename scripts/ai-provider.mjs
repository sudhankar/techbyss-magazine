/**
 * Provider-independent AI client for the TechByss editorial workflow.
 *
 * Supported modes:
 *   - cloudflare-workers-ai (default, Gemma 4 by default)
 *   - openai-compatible (manual opt-in; only use after verifying a provider's free plan)
 *   - disabled (no AI calls)
 *
 * There is deliberately NO automatic fallback. A provider error or quota limit
 * stops that day's article; it never switches to a possibly paid service.
 */

export const DEFAULT_PROVIDER = 'cloudflare-workers-ai';
export const DEFAULT_CLOUDFLARE_MODEL = '@cf/google/gemma-4-26b-a4b-it';

function required(env, key, message) {
  const value = String(env[key] || '').trim();
  if (!value) throw new Error(message || `${key} सेट नहीं है।`);
  return value;
}

function normalizeChatCompletionsUrl(baseUrl) {
  let parsed;
  try {
    parsed = new URL(baseUrl);
  } catch {
    throw new Error('AI_BASE_URL सही URL नहीं है। उदाहरण: https://api.example.com/v1');
  }
  const localHost = ['localhost', '127.0.0.1', '::1'].includes(parsed.hostname);
  if (parsed.protocol !== 'https:' && !localHost) {
    throw new Error('सुरक्षा के लिए AI_BASE_URL में HTTPS जरूरी है।');
  }
  const cleaned = parsed.toString().replace(/\/+$/, '');
  return cleaned.endsWith('/chat/completions') ? cleaned : `${cleaned}/chat/completions`;
}

export function getAIProviderInfo(env = process.env) {
  const provider = String(env.AI_PROVIDER || DEFAULT_PROVIDER).trim().toLowerCase();

  if (provider === 'disabled' || provider === 'manual-only') {
    return { enabled: false, provider: 'disabled', model: null, label: 'AI बंद' };
  }

  if (provider === 'cloudflare-workers-ai') {
    const accountId = String(env.CF_ACCOUNT_ID || '').trim();
    const apiToken = String(env.CF_API_TOKEN || '').trim();
    if (!accountId || !apiToken) {
      throw new Error('Cloudflare mode के लिए GitHub Secrets में CF_ACCOUNT_ID और CF_API_TOKEN जोड़ें।');
    }
    return {
      enabled: true,
      provider,
      model: String(env.AI_MODEL || DEFAULT_CLOUDFLARE_MODEL).trim(),
      label: 'Cloudflare Workers AI',
      accountId,
      apiToken,
    };
  }

  if (provider === 'openai-compatible') {
    const baseUrl = required(env, 'AI_BASE_URL', 'OpenAI-compatible mode के लिए AI_BASE_URL Repository Variable जोड़ें।');
    const apiKey = required(env, 'AI_API_KEY', 'OpenAI-compatible mode के लिए AI_API_KEY GitHub Secret जोड़ें।');
    const model = required(env, 'AI_MODEL', 'OpenAI-compatible mode के लिए AI_MODEL Repository Variable जोड़ें।');
    return {
      enabled: true,
      provider,
      model,
      label: 'OpenAI-compatible API',
      endpoint: normalizeChatCompletionsUrl(baseUrl),
      apiKey,
    };
  }

  throw new Error(`AI_PROVIDER '${provider}' समर्थित नहीं है। विकल्प: cloudflare-workers-ai, openai-compatible, disabled.`);
}

function extractText(data) {
  const result = data?.result || data;
  const content = result?.response
    ?? result?.choices?.[0]?.message?.content
    ?? result?.result?.response;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content.map((part) => typeof part === 'string' ? part : (part?.text || '')).join('\n');
  }
  return '';
}

async function readResponse(response) {
  const raw = await response.text();
  let data = {};
  try { data = raw ? JSON.parse(raw) : {}; } catch { data = { raw }; }
  return { data, raw };
}

export async function callAI({ system, user, maxTokens, env = process.env, fetchImpl = fetch }) {
  const info = getAIProviderInfo(env);
  if (!info.enabled) throw new Error('AI_PROVIDER=disabled है; कोई AI call नहीं की गई।');

  const messages = [
    { role: 'system', content: system },
    { role: 'user', content: user },
  ];

  let endpoint;
  let headers;
  let body;

  if (info.provider === 'cloudflare-workers-ai') {
    endpoint = `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(info.accountId)}/ai/run/${info.model}`;
    headers = {
      authorization: `Bearer ${info.apiToken}`,
      'content-type': 'application/json',
    };
    body = {
      messages,
      max_completion_tokens: maxTokens,
      temperature: 0.35,
      top_p: 0.9,
      response_format: { type: 'json_object' },
    };
  } else {
    endpoint = info.endpoint;
    headers = {
      authorization: `Bearer ${info.apiKey}`,
      'content-type': 'application/json',
    };
    body = {
      model: info.model,
      messages,
      max_tokens: maxTokens,
      temperature: 0.35,
      top_p: 0.9,
    };
  }

  const response = await fetchImpl(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(180000),
  });
  const { data, raw } = await readResponse(response);
  if (!response.ok || data.success === false || data.error) {
    const detail = JSON.stringify(data.errors || data.error || data).slice(0, 900);
    throw new Error(`${info.label} request failed (${response.status}): ${detail}`);
  }
  const output = extractText(data);
  if (!output) throw new Error(`${info.label} से text response नहीं मिला: ${raw.slice(0, 900)}`);
  return { text: output, provider: info.provider, model: info.model };
}
