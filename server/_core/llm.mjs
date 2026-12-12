const baseUrl = (process.env.BUILT_IN_FORGE_API_URL || '').replace(/\/$/, '')
const apiKey = process.env.BUILT_IN_FORGE_API_KEY

function endpoint(path) {
  if (!baseUrl || !apiKey) throw new Error('Built-in LLM credentials are unavailable')
  return `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`
}

async function forgeFetch(path, init = {}) {
  const response = await fetch(endpoint(path), {
    ...init,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', ...(init.headers || {}) },
  })
  if (!response.ok) throw new Error(`Built-in LLM request failed: ${response.status}`)
  return response
}

export async function listLLMModels() {
  const response = await forgeFetch('/v1/models')
  const payload = await response.json()
  return Array.isArray(payload.data) ? payload.data : Array.isArray(payload.models) ? payload.models : []
}

export async function invokeLLM({ messages, responseFormat }) {
  const models = await listLLMModels()
  const model = process.env.VOICE_LLM_MODEL || models.find((item) => /gpt|claude|gemini/i.test(item.id || ''))?.id || models[0]?.id
  if (!model) throw new Error('No built-in LLM model is available')
  const response = await forgeFetch('/v1/chat/completions', {
    method: 'POST',
    body: JSON.stringify({ model, messages, max_completion_tokens: 700, response_format: responseFormat }),
  })
  const payload = await response.json()
  const content = payload.choices?.[0]?.message?.content
  if (typeof content !== 'string') throw new Error('The built-in LLM returned no text')
  return JSON.parse(content)
}

export async function synthesizeSpeech({ text, language = 'ar' }) {
  const model = process.env.BUILT_IN_TTS_MODEL || 'gpt-4o-mini-tts'
  const response = await forgeFetch('/v1/audio/speech', {
    method: 'POST',
    body: JSON.stringify({ model, input: text, voice: language === 'ar' ? 'alloy' : 'alloy', response_format: 'mp3' }),
  })
  return Buffer.from(await response.arrayBuffer())
}
